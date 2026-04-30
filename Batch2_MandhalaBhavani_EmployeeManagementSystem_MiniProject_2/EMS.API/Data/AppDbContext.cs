using EMS.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EMS.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<AppUser> AppUsers => Set<AppUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Employee>().HasIndex(x => x.Email).IsUnique();
        modelBuilder.Entity<AppUser>().HasIndex(x => x.Username).IsUnique();
        modelBuilder.Entity<Employee>().Property(x => x.Salary).HasColumnType("decimal(18,2)");

        var seedTime = new DateTime(2026, 4, 1, 0, 0, 0, DateTimeKind.Utc);

        modelBuilder.Entity<Employee>().HasData(
            new Employee { Id = 1, FirstName = "Priya", LastName = "Menon", Email = "priya@xyz.com", Phone = "9876543210", Department = "Engineering", Designation = "Software Engineer", Salary = 750000m, JoinDate = new DateTime(2022, 6, 15, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(1), UpdatedAt = seedTime.AddMinutes(1) },
            new Employee { Id = 2, FirstName = "Rahul", LastName = "Sharma", Email = "rahul@xyz.com", Phone = "9876543211", Department = "HR", Designation = "HR Executive", Salary = 450000m, JoinDate = new DateTime(2021, 3, 10, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(2), UpdatedAt = seedTime.AddMinutes(2) },
            new Employee { Id = 3, FirstName = "Anita", LastName = "Patel", Email = "anita@xyz.com", Phone = "9876543212", Department = "Finance", Designation = "Accountant", Salary = 550000m, JoinDate = new DateTime(2020, 2, 18, 0, 0, 0, DateTimeKind.Utc), Status = "Inactive", CreatedAt = seedTime.AddMinutes(3), UpdatedAt = seedTime.AddMinutes(3) },
            new Employee { Id = 4, FirstName = "Kiran", LastName = "Reddy", Email = "kiran@xyz.com", Phone = "9876543213", Department = "Engineering", Designation = "Developer", Salary = 650000m, JoinDate = new DateTime(2022, 9, 10, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(4), UpdatedAt = seedTime.AddMinutes(4) },
            new Employee { Id = 5, FirstName = "Sneha", LastName = "Iyer", Email = "sneha@xyz.com", Phone = "9876543214", Department = "Marketing", Designation = "Marketing Executive", Salary = 500000m, JoinDate = new DateTime(2021, 11, 21, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(5), UpdatedAt = seedTime.AddMinutes(5) },
            new Employee { Id = 6, FirstName = "Arjun", LastName = "Kapoor", Email = "arjun@xyz.com", Phone = "9876543215", Department = "Operations", Designation = "Operations Manager", Salary = 700000m, JoinDate = new DateTime(2019, 7, 1, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(6), UpdatedAt = seedTime.AddMinutes(6) },
            new Employee { Id = 7, FirstName = "Divya", LastName = "Nair", Email = "divya@xyz.com", Phone = "9876543216", Department = "HR", Designation = "HR Manager", Salary = 620000m, JoinDate = new DateTime(2020, 1, 15, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(7), UpdatedAt = seedTime.AddMinutes(7) },
            new Employee { Id = 8, FirstName = "Ravi", LastName = "Kumar", Email = "ravi@xyz.com", Phone = "9876543217", Department = "Engineering", Designation = "Tech Lead", Salary = 900000m, JoinDate = new DateTime(2018, 12, 1, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(8), UpdatedAt = seedTime.AddMinutes(8) },
            new Employee { Id = 9, FirstName = "Meena", LastName = "Das", Email = "meena@xyz.com", Phone = "9876543218", Department = "Finance", Designation = "Financial Analyst", Salary = 580000m, JoinDate = new DateTime(2021, 4, 12, 0, 0, 0, DateTimeKind.Utc), Status = "Inactive", CreatedAt = seedTime.AddMinutes(9), UpdatedAt = seedTime.AddMinutes(9) },
            new Employee { Id = 10, FirstName = "Suresh", LastName = "Naidu", Email = "suresh@xyz.com", Phone = "9876543219", Department = "Operations", Designation = "Supervisor", Salary = 480000m, JoinDate = new DateTime(2022, 2, 18, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(10), UpdatedAt = seedTime.AddMinutes(10) },
            new Employee { Id = 11, FirstName = "Pooja", LastName = "Singh", Email = "pooja@xyz.com", Phone = "9876543220", Department = "Marketing", Designation = "Content Manager", Salary = 540000m, JoinDate = new DateTime(2021, 8, 8, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(11), UpdatedAt = seedTime.AddMinutes(11) },
            new Employee { Id = 12, FirstName = "Vikas", LastName = "Gupta", Email = "vikas@xyz.com", Phone = "9876543221", Department = "Engineering", Designation = "QA Engineer", Salary = 470000m, JoinDate = new DateTime(2022, 1, 10, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(12), UpdatedAt = seedTime.AddMinutes(12) },
            new Employee { Id = 13, FirstName = "Neha", LastName = "Joshi", Email = "neha@xyz.com", Phone = "9876543222", Department = "HR", Designation = "Recruiter", Salary = 420000m, JoinDate = new DateTime(2023, 3, 5, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(13), UpdatedAt = seedTime.AddMinutes(13) },
            new Employee { Id = 14, FirstName = "Amit", LastName = "Verma", Email = "amit@xyz.com", Phone = "9876543223", Department = "Finance", Designation = "Auditor", Salary = 600000m, JoinDate = new DateTime(2019, 6, 17, 0, 0, 0, DateTimeKind.Utc), Status = "Inactive", CreatedAt = seedTime.AddMinutes(14), UpdatedAt = seedTime.AddMinutes(14) },
            new Employee { Id = 15, FirstName = "Lakshmi", LastName = "Prasad", Email = "lakshmi@xyz.com", Phone = "9876543224", Department = "Operations", Designation = "Coordinator", Salary = 450000m, JoinDate = new DateTime(2022, 12, 1, 0, 0, 0, DateTimeKind.Utc), Status = "Active", CreatedAt = seedTime.AddMinutes(15), UpdatedAt = seedTime.AddMinutes(15) }
        );

        modelBuilder.Entity<AppUser>().HasData(
            new AppUser { Id = 1, Username = "admin", PasswordHash = "$2a$12$l6enjZgHN0YRb.IbTrv69.9CvB3rOyZUWgZN2.pmnMu254IYK2/H2", Role = "Admin", CreatedAt = seedTime },
            new AppUser { Id = 2, Username = "viewer", PasswordHash = "$2a$12$rMhtPcKasHEPpqpPPkvqUO92PyLPV5G08prgTI.6n8Y2mES1pWx9i", Role = "Viewer", CreatedAt = seedTime.AddMinutes(1) }
        );
    }
}

