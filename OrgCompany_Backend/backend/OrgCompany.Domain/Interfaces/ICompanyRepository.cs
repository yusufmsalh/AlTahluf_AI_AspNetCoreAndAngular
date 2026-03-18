using OrgCompany.Domain.Entities;

namespace OrgCompany.Domain.Interfaces;

public interface ICompanyRepository : IRepository<Company>
{
    Task<(IEnumerable<Company> Items, int TotalCount)> SearchAsync(
        int? organizationId, string? name, string? code, string? country,
        int page, int pageSize, string? sortColumn, bool ascending);
}
