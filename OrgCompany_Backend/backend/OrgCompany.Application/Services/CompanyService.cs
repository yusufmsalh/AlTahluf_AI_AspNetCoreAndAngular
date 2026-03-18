using Microsoft.Extensions.Logging;
using OrgCompany.Application.DTOs;
using OrgCompany.Application.Interfaces;
using OrgCompany.Domain.Entities;
using OrgCompany.Domain.Interfaces;

namespace OrgCompany.Application.Services;

public class CompanyService : ICompanyService
{
    private readonly ICompanyRepository _repository;
    private readonly IOrganizationRepository _orgRepository;
    private readonly ILogger<CompanyService> _logger;

    public CompanyService(
        ICompanyRepository repository,
        IOrganizationRepository orgRepository,
        ILogger<CompanyService> logger)
    {
        _repository = repository;
        _orgRepository = orgRepository;
        _logger = logger;
    }

    public async Task<CompanyDto?> GetByIdAsync(int id)
    {
        var company = await _repository.GetByIdAsync(id);
        return company is null ? null : MapToDto(company);
    }

    public async Task<PagedResult<CompanyDto>> SearchAsync(CompanySearchDto searchDto)
    {
        var (items, totalCount) = await _repository.SearchAsync(
            searchDto.OrganizationId,
            searchDto.Name?.Trim(),
            searchDto.Code?.Trim(),
            searchDto.Country,
            searchDto.Page,
            searchDto.PageSize,
            searchDto.SortColumn,
            searchDto.Ascending);

        var totalPages = (int)Math.Ceiling(totalCount / (double)searchDto.PageSize);

        return new PagedResult<CompanyDto>(
            items.Select(MapToDto),
            totalCount,
            searchDto.Page,
            searchDto.PageSize,
            totalPages);
    }

    public async Task<CompanyDto> CreateAsync(CreateCompanyDto dto)
    {
        var org = await _orgRepository.GetByIdAsync(dto.OrganizationId)
            ?? throw new KeyNotFoundException($"Organization with ID {dto.OrganizationId} not found.");

        var company = new Company
        {
            OrganizationId = dto.OrganizationId,
            Name = dto.Name.Trim(),
            Code = dto.Code.Trim().ToUpper(),
            Country = dto.Country,
            Phone = dto.Phone.Trim(),
            FullAddress = dto.FullAddress.Trim(),
            CreationDate = DateTime.UtcNow,
            Organization = org
        };

        var created = await _repository.AddAsync(company);
        _logger.LogInformation("Company created: {Code} - {Name} under org {OrgId}", created.Code, created.Name, created.OrganizationId);
        return MapToDto(created);
    }

    public async Task<CompanyDto> UpdateAsync(UpdateCompanyDto dto)
    {
        var company = await _repository.GetByIdAsync(dto.Id)
            ?? throw new KeyNotFoundException($"Company with ID {dto.Id} not found.");

        if (company.OrganizationId != dto.OrganizationId)
        {
            var org = await _orgRepository.GetByIdAsync(dto.OrganizationId)
                ?? throw new KeyNotFoundException($"Organization with ID {dto.OrganizationId} not found.");
            company.Organization = org;
        }

        company.OrganizationId = dto.OrganizationId;
        company.Name = dto.Name.Trim();
        company.Code = dto.Code.Trim().ToUpper();
        company.Country = dto.Country;
        company.Phone = dto.Phone.Trim();
        company.FullAddress = dto.FullAddress.Trim();
        company.UpdatingDate = DateTime.UtcNow;

        await _repository.UpdateAsync(company);
        _logger.LogInformation("Company updated: {Code} - {Name}", company.Code, company.Name);
        return MapToDto(company);
    }

    public async Task DeleteAsync(int id)
    {
        var company = await _repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Company with ID {id} not found.");

        await _repository.DeleteAsync(company);
        _logger.LogInformation("Company deleted: ID {Id}", id);
    }

    private static CompanyDto MapToDto(Company c) => new(
        c.Id, c.OrganizationId, c.Organization?.Name ?? string.Empty,
        c.Name, c.Code, c.Country, c.Phone, c.FullAddress,
        c.CreationDate, c.UpdatingDate);
}
