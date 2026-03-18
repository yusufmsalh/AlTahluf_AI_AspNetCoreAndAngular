namespace OrgCompany.Application.DTOs;

public record OrganizationDto(
    int Id,
    string Name,
    string Code,
    string Country,
    string Phone,
    string FullAddress,
    DateTime CreationDate,
    DateTime? UpdatingDate
);

public record CreateOrganizationDto(
    string Name,
    string Code,
    string Country,
    string Phone,
    string FullAddress
);

public record UpdateOrganizationDto(
    int Id,
    string Name,
    string Code,
    string Country,
    string Phone,
    string FullAddress
);

public record OrganizationSearchDto(
    string? Name,
    string? Code,
    string? Country,
    int Page = 1,
    int PageSize = 10,
    string? SortColumn = "Name",
    bool Ascending = true
);

public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages
);
