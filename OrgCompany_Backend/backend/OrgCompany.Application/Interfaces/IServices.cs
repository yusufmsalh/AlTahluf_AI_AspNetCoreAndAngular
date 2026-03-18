using OrgCompany.Application.DTOs;

namespace OrgCompany.Application.Interfaces;

public interface IOrganizationService
{
    Task<OrganizationDto?> GetByIdAsync(int id);
    Task<IEnumerable<OrganizationDto>> GetAllAsync();
    Task<PagedResult<OrganizationDto>> SearchAsync(OrganizationSearchDto searchDto);
    Task<OrganizationDto> CreateAsync(CreateOrganizationDto dto);
    Task<OrganizationDto> UpdateAsync(UpdateOrganizationDto dto);
    Task DeleteAsync(int id);
}

public interface ICompanyService
{
    Task<CompanyDto?> GetByIdAsync(int id);
    Task<PagedResult<CompanyDto>> SearchAsync(CompanySearchDto searchDto);
    Task<CompanyDto> CreateAsync(CreateCompanyDto dto);
    Task<CompanyDto> UpdateAsync(UpdateCompanyDto dto);
    Task DeleteAsync(int id);
}
