namespace OrgCompany.Application.DTOs;

public record CompanyDto(
    int Id,
    int OrganizationId,
    string OrganizationName,
    string Name,
    string Code,
    string Country,
    string Phone,
    string FullAddress,
    DateTime CreationDate,
    DateTime? UpdatingDate
);

public record CreateCompanyDto(
    int OrganizationId,
    string Name,
    string Code,
    string Country,
    string Phone,
    string FullAddress
);

public record UpdateCompanyDto(
    int Id,
    int OrganizationId,
    string Name,
    string Code,
    string Country,
    string Phone,
    string FullAddress
);

public record CompanySearchDto(
    int? OrganizationId,
    string? Name,
    string? Code,
    string? Country,
    int Page = 1,
    int PageSize = 10,
    string? SortColumn = "Name",
    bool Ascending = true
);
