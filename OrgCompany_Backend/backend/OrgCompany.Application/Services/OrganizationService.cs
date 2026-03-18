using Microsoft.Extensions.Logging;
using OrgCompany.Application.DTOs;
using OrgCompany.Application.Interfaces;
using OrgCompany.Domain.Entities;
using OrgCompany.Domain.Interfaces;

namespace OrgCompany.Application.Services;

public class OrganizationService : IOrganizationService
{
    private readonly IOrganizationRepository _repository;
    private readonly ILogger<OrganizationService> _logger;

    public OrganizationService(IOrganizationRepository repository, ILogger<OrganizationService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<OrganizationDto?> GetByIdAsync(int id)
    {
        var org = await _repository.GetByIdAsync(id);
        return org is null ? null : MapToDto(org);
    }

    public async Task<IEnumerable<OrganizationDto>> GetAllAsync()
    {
        var orgs = await _repository.GetAllAsync();
        return orgs.Select(MapToDto);
    }

    public async Task<PagedResult<OrganizationDto>> SearchAsync(OrganizationSearchDto searchDto)
    {
        var (items, totalCount) = await _repository.SearchAsync(
            searchDto.Name?.Trim(),
            searchDto.Code?.Trim(),
            searchDto.Country,
            searchDto.Page,
            searchDto.PageSize,
            searchDto.SortColumn,
            searchDto.Ascending);

        var totalPages = (int)Math.Ceiling(totalCount / (double)searchDto.PageSize);

        return new PagedResult<OrganizationDto>(
            items.Select(MapToDto),
            totalCount,
            searchDto.Page,
            searchDto.PageSize,
            totalPages);
    }

    public async Task<OrganizationDto> CreateAsync(CreateOrganizationDto dto)
    {
        var org = new Organization
        {
            Name = dto.Name.Trim(),
            Code = dto.Code.Trim().ToUpper(),
            Country = dto.Country,
            Phone = dto.Phone.Trim(),
            FullAddress = dto.FullAddress.Trim(),
            CreationDate = DateTime.UtcNow
        };

        var created = await _repository.AddAsync(org);
        _logger.LogInformation("Organization created: {Code} - {Name}", created.Code, created.Name);
        return MapToDto(created);
    }

    public async Task<OrganizationDto> UpdateAsync(UpdateOrganizationDto dto)
    {
        var org = await _repository.GetByIdAsync(dto.Id)
            ?? throw new KeyNotFoundException($"Organization with ID {dto.Id} not found.");

        org.Name = dto.Name.Trim();
        org.Code = dto.Code.Trim().ToUpper();
        org.Country = dto.Country;
        org.Phone = dto.Phone.Trim();
        org.FullAddress = dto.FullAddress.Trim();
        org.UpdatingDate = DateTime.UtcNow;

        await _repository.UpdateAsync(org);
        _logger.LogInformation("Organization updated: {Code} - {Name}", org.Code, org.Name);
        return MapToDto(org);
    }

    public async Task DeleteAsync(int id)
    {
        var org = await _repository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Organization with ID {id} not found.");

        await _repository.DeleteAsync(org);
        _logger.LogInformation("Organization deleted: ID {Id}", id);
    }

    private static OrganizationDto MapToDto(Organization org) => new(
        org.Id, org.Name, org.Code, org.Country,
        org.Phone, org.FullAddress, org.CreationDate, org.UpdatingDate);
}
