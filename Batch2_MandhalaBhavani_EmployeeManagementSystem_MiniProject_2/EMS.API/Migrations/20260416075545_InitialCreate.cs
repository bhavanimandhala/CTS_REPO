using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace EMS.API.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AppUsers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Username = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Role = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppUsers", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Employees",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FirstName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    LastName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Phone = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    Department = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Designation = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Salary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    JoinDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Employees", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "AppUsers",
                columns: new[] { "Id", "CreatedAt", "PasswordHash", "Role", "Username" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 4, 1, 0, 0, 0, 0, DateTimeKind.Utc), "$2a$12$l6enjZgHN0YRb.IbTrv69.9CvB3rOyZUWgZN2.pmnMu254IYK2/H2", "Admin", "admin" },
                    { 2, new DateTime(2026, 4, 1, 0, 1, 0, 0, DateTimeKind.Utc), "$2a$12$rMhtPcKasHEPpqpPPkvqUO92PyLPV5G08prgTI.6n8Y2mES1pWx9i", "Viewer", "viewer" }
                });

            migrationBuilder.InsertData(
                table: "Employees",
                columns: new[] { "Id", "CreatedAt", "Department", "Designation", "Email", "FirstName", "JoinDate", "LastName", "Phone", "Salary", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, new DateTime(2026, 4, 1, 0, 1, 0, 0, DateTimeKind.Utc), "Engineering", "Software Engineer", "priya@xyz.com", "Priya", new DateTime(2022, 6, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Menon", "9876543210", 750000m, "Active", new DateTime(2026, 4, 1, 0, 1, 0, 0, DateTimeKind.Utc) },
                    { 2, new DateTime(2026, 4, 1, 0, 2, 0, 0, DateTimeKind.Utc), "HR", "HR Executive", "rahul@xyz.com", "Rahul", new DateTime(2021, 3, 10, 0, 0, 0, 0, DateTimeKind.Utc), "Sharma", "9876543211", 450000m, "Active", new DateTime(2026, 4, 1, 0, 2, 0, 0, DateTimeKind.Utc) },
                    { 3, new DateTime(2026, 4, 1, 0, 3, 0, 0, DateTimeKind.Utc), "Finance", "Accountant", "anita@xyz.com", "Anita", new DateTime(2020, 2, 18, 0, 0, 0, 0, DateTimeKind.Utc), "Patel", "9876543212", 550000m, "Inactive", new DateTime(2026, 4, 1, 0, 3, 0, 0, DateTimeKind.Utc) },
                    { 4, new DateTime(2026, 4, 1, 0, 4, 0, 0, DateTimeKind.Utc), "Engineering", "Developer", "kiran@xyz.com", "Kiran", new DateTime(2022, 9, 10, 0, 0, 0, 0, DateTimeKind.Utc), "Reddy", "9876543213", 650000m, "Active", new DateTime(2026, 4, 1, 0, 4, 0, 0, DateTimeKind.Utc) },
                    { 5, new DateTime(2026, 4, 1, 0, 5, 0, 0, DateTimeKind.Utc), "Marketing", "Marketing Executive", "sneha@xyz.com", "Sneha", new DateTime(2021, 11, 21, 0, 0, 0, 0, DateTimeKind.Utc), "Iyer", "9876543214", 500000m, "Active", new DateTime(2026, 4, 1, 0, 5, 0, 0, DateTimeKind.Utc) },
                    { 6, new DateTime(2026, 4, 1, 0, 6, 0, 0, DateTimeKind.Utc), "Operations", "Operations Manager", "arjun@xyz.com", "Arjun", new DateTime(2019, 7, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Kapoor", "9876543215", 700000m, "Active", new DateTime(2026, 4, 1, 0, 6, 0, 0, DateTimeKind.Utc) },
                    { 7, new DateTime(2026, 4, 1, 0, 7, 0, 0, DateTimeKind.Utc), "HR", "HR Manager", "divya@xyz.com", "Divya", new DateTime(2020, 1, 15, 0, 0, 0, 0, DateTimeKind.Utc), "Nair", "9876543216", 620000m, "Active", new DateTime(2026, 4, 1, 0, 7, 0, 0, DateTimeKind.Utc) },
                    { 8, new DateTime(2026, 4, 1, 0, 8, 0, 0, DateTimeKind.Utc), "Engineering", "Tech Lead", "ravi@xyz.com", "Ravi", new DateTime(2018, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Kumar", "9876543217", 900000m, "Active", new DateTime(2026, 4, 1, 0, 8, 0, 0, DateTimeKind.Utc) },
                    { 9, new DateTime(2026, 4, 1, 0, 9, 0, 0, DateTimeKind.Utc), "Finance", "Financial Analyst", "meena@xyz.com", "Meena", new DateTime(2021, 4, 12, 0, 0, 0, 0, DateTimeKind.Utc), "Das", "9876543218", 580000m, "Inactive", new DateTime(2026, 4, 1, 0, 9, 0, 0, DateTimeKind.Utc) },
                    { 10, new DateTime(2026, 4, 1, 0, 10, 0, 0, DateTimeKind.Utc), "Operations", "Supervisor", "suresh@xyz.com", "Suresh", new DateTime(2022, 2, 18, 0, 0, 0, 0, DateTimeKind.Utc), "Naidu", "9876543219", 480000m, "Active", new DateTime(2026, 4, 1, 0, 10, 0, 0, DateTimeKind.Utc) },
                    { 11, new DateTime(2026, 4, 1, 0, 11, 0, 0, DateTimeKind.Utc), "Marketing", "Content Manager", "pooja@xyz.com", "Pooja", new DateTime(2021, 8, 8, 0, 0, 0, 0, DateTimeKind.Utc), "Singh", "9876543220", 540000m, "Active", new DateTime(2026, 4, 1, 0, 11, 0, 0, DateTimeKind.Utc) },
                    { 12, new DateTime(2026, 4, 1, 0, 12, 0, 0, DateTimeKind.Utc), "Engineering", "QA Engineer", "vikas@xyz.com", "Vikas", new DateTime(2022, 1, 10, 0, 0, 0, 0, DateTimeKind.Utc), "Gupta", "9876543221", 470000m, "Active", new DateTime(2026, 4, 1, 0, 12, 0, 0, DateTimeKind.Utc) },
                    { 13, new DateTime(2026, 4, 1, 0, 13, 0, 0, DateTimeKind.Utc), "HR", "Recruiter", "neha@xyz.com", "Neha", new DateTime(2023, 3, 5, 0, 0, 0, 0, DateTimeKind.Utc), "Joshi", "9876543222", 420000m, "Active", new DateTime(2026, 4, 1, 0, 13, 0, 0, DateTimeKind.Utc) },
                    { 14, new DateTime(2026, 4, 1, 0, 14, 0, 0, DateTimeKind.Utc), "Finance", "Auditor", "amit@xyz.com", "Amit", new DateTime(2019, 6, 17, 0, 0, 0, 0, DateTimeKind.Utc), "Verma", "9876543223", 600000m, "Inactive", new DateTime(2026, 4, 1, 0, 14, 0, 0, DateTimeKind.Utc) },
                    { 15, new DateTime(2026, 4, 1, 0, 15, 0, 0, DateTimeKind.Utc), "Operations", "Coordinator", "lakshmi@xyz.com", "Lakshmi", new DateTime(2022, 12, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Prasad", "9876543224", 450000m, "Active", new DateTime(2026, 4, 1, 0, 15, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppUsers_Username",
                table: "AppUsers",
                column: "Username",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Employees_Email",
                table: "Employees",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppUsers");

            migrationBuilder.DropTable(
                name: "Employees");
        }
    }
}
