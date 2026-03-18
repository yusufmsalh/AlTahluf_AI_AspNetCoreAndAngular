using Microsoft.EntityFrameworkCore;
using OrgCompany.Domain.Entities;

namespace OrgCompany.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Organization> Organizations => Set<Organization>();
    public DbSet<Company> Companies => Set<Company>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Organization>(e =>
        {
            e.HasKey(o => o.Id);
            e.Property(o => o.Name).IsRequired().HasMaxLength(200);
            e.Property(o => o.Code).IsRequired().HasMaxLength(50);
            e.Property(o => o.Country).IsRequired().HasMaxLength(100);
            e.Property(o => o.Phone).IsRequired().HasMaxLength(50);
            e.Property(o => o.FullAddress).IsRequired().HasMaxLength(500);
            e.HasIndex(o => o.Code).IsUnique();
        });

        modelBuilder.Entity<Company>(e =>
        {
            e.HasKey(c => c.Id);
            e.Property(c => c.Name).IsRequired().HasMaxLength(200);
            e.Property(c => c.Code).IsRequired().HasMaxLength(50);
            e.Property(c => c.Country).IsRequired().HasMaxLength(100);
            e.Property(c => c.Phone).IsRequired().HasMaxLength(50);
            e.Property(c => c.FullAddress).IsRequired().HasMaxLength(500);
            e.HasIndex(c => c.Code).IsUnique();
            e.HasOne(c => c.Organization)
             .WithMany(o => o.Companies)
             .HasForeignKey(c => c.OrganizationId)
             .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
