using Microsoft.EntityFrameworkCore;
using OrgCompany.Domain.Entities;
using OrgCompany.Domain.Interfaces;
using OrgCompany.Infrastructure.Data;

namespace OrgCompany.Infrastructure.Repositories;

public class OrganizationRepository : Repository<Organization>, IOrganizationRepository
{
    public OrganizationRepository(AppDbContext context) : base(context) { }

    public async Task<(IEnumerable<Organization> Items, int TotalCount)> SearchAsync(
        string? name, string? code, string? country,
        int page, int pageSize, string? sortColumn, bool ascending)
    {
        var query = _dbSet.AsQueryable();

        if (!string.IsNullOrWhiteSpace(name))
            query = query.Where(o => o.Name.ToLower().Contains(name.ToLower()));

        if (!string.IsNullOrWhiteSpace(code))
            query = query.Where(o => o.Code.ToLower().Contains(code.ToLower()));

        if (!string.IsNullOrWhiteSpace(country) && country != "All")
            query = query.Where(o => o.Country == country);

        var total = await query.CountAsync();

        query = (sortColumn?.ToLower(), ascending) switch
        {
            ("code", true)  => query.OrderBy(o => o.Code),
            ("code", false) => query.OrderByDescending(o => o.Code),
            ("phone", true) => query.OrderBy(o => o.Phone),
            ("phone", false)=> query.OrderByDescending(o => o.Phone),
            (_, true)       => query.OrderBy(o => o.Name),
            (_, false)      => query.OrderByDescending(o => o.Name)
        };

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }
}
