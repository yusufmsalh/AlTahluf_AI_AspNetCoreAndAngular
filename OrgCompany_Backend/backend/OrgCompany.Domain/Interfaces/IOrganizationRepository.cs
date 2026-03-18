using OrgCompany.Domain.Entities;

namespace OrgCompany.Domain.Interfaces;

public interface IOrganizationRepository : IRepository<Organization>
{
    Task<(IEnumerable<Organization> Items, int TotalCount)> SearchAsync(
        string? name, string? code, string? country,
        int page, int pageSize, string? sortColumn, bool ascending);
}
