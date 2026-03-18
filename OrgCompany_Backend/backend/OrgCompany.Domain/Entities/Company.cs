namespace OrgCompany.Domain.Entities;

public class Company
{
    public int Id { get; set; }
    public int OrganizationId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string FullAddress { get; set; } = string.Empty;
    public DateTime CreationDate { get; set; }
    public DateTime? UpdatingDate { get; set; }

    public Organization Organization { get; set; } = null!;
}
