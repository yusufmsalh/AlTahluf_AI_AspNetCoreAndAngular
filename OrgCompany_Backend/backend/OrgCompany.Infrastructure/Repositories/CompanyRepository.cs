using Microsoft.EntityFrameworkCore;
using OrgCompany.Domain.Entities;
using OrgCompany.Domain.Interfaces;
using OrgCompany.Infrastructure.Data;

namespace OrgCompany.Infrastructure.Repositories;

public class CompanyRepository : Repository<Company>, ICompanyRepository
{
    public CompanyRepository(AppDbContext context) : base(context) { }

    public  async Task<Company?> GetByIdAsync(int id)
        => await _dbSet.Include(c => c.Organization).FirstOrDefaultAsync(c => c.Id == id);

    public async Task<(IEnumerable<Company> Items, int TotalCount)> SearchAsync(
        int? organizationId, string? name, string? code, string? country,
        int page, int pageSize, string? sortColumn, bool ascending)
    {
        var query = _dbSet.Include(c => c.Organization).AsQueryable();

        if (organizationId.HasValue)
            query = query.Where(c => c.OrganizationId == organizationId.Value);

        if (!string.IsNullOrWhiteSpace(name))
            query = query.Where(c => c.Name.ToLower().Contains(name.ToLower()));

        if (!string.IsNullOrWhiteSpace(code))
            query = query.Where(c => c.Code.ToLower().Contains(code.ToLower()));

        if (!string.IsNullOrWhiteSpace(country) && country != "All")
            query = query.Where(c => c.Country == country);

        var total = await query.CountAsync();

        query = (sortColumn?.ToLower(), ascending) switch
        {
            ("code", true)             => query.OrderBy(c => c.Code),
            ("code", false)            => query.OrderByDescending(c => c.Code),
            ("phone", true)            => query.OrderBy(c => c.Phone),
            ("phone", false)           => query.OrderByDescending(c => c.Phone),
            ("organizationname", true) => query.OrderBy(c => c.Organization.Name),
            ("organizationname", false)=> query.OrderByDescending(c => c.Organization.Name),
            (_, true)                  => query.OrderBy(c => c.Name),
            (_, false)                 => query.OrderByDescending(c => c.Name)
        };

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }
}
