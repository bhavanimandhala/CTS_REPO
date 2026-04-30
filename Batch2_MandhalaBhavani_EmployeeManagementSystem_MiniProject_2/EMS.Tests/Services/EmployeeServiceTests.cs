using EMS.API.DTOs;
using EMS.API.Models;
using EMS.API.Services;
using Moq;

namespace EMS.Tests.Services;

[TestFixture]
public class EmployeeServiceTests
{
    private Mock<IEmployeeRepository> _repositoryMock = null!;
    private EmployeeService _service = null!;

    [SetUp]
    public void Setup()
    {
        _repositoryMock = new Mock<IEmployeeRepository>();
        _service = new EmployeeService(_repositoryMock.Object);
    }

    [Test]
    public async Task GetByIdAsync_ValidId_ReturnsMappedEmployee()
    {
        _repositoryMock.Setup(x => x.GetByIdAsync(1))
            .ReturnsAsync(new Employee
            {
                Id = 1,
                FirstName = "Priya",
                LastName = "Menon",
                Email = "priya@xyz.com",
                Phone = "9876543210",
                Department = "Engineering",
                Designation = "Software Engineer",
                Salary = 750000m,
                JoinDate = new DateTime(2022, 6, 15, 0, 0, 0, DateTimeKind.Utc),
                Status = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            });

        var result = await _service.GetByIdAsync(1);

        Assert.That(result, Is.Not.Null);
        Assert.That(result!.FirstName, Is.EqualTo("Priya"));
        _repositoryMock.Verify(x => x.GetByIdAsync(1), Times.Once);
    }

    [Test]
    public async Task GetByIdAsync_InvalidId_ReturnsNull()
    {
        _repositoryMock.Setup(x => x.GetByIdAsync(999))
            .ReturnsAsync((Employee?)null);

        var result = await _service.GetByIdAsync(999);

        Assert.That(result, Is.Null);
    }

    [Test]
    public async Task CreateAsync_AddsEmployeeThroughRepository()
    {
        var dto = new EmployeeRequestDto
        {
            FirstName = "Asha",
            LastName = "Varma",
            Email = "asha@xyz.com",
            Phone = "9123456789",
            Department = "HR",
            Designation = "Recruiter",
            Salary = 400000m,
            JoinDate = new DateTime(2024, 1, 1),
            Status = "Active"
        };

        Employee? savedEmployee = null;

        _repositoryMock.Setup(x => x.AddAsync(It.IsAny<Employee>()))
            .Callback<Employee>(employee =>
            {
                employee.Id = 99;
                savedEmployee = employee;
            })
            .Returns(Task.CompletedTask);

        _repositoryMock.Setup(x => x.SaveChangesAsync()).Returns(Task.CompletedTask);

        var result = await _service.CreateAsync(dto);

        Assert.That(result.Id, Is.EqualTo(99));
        Assert.That(savedEmployee, Is.Not.Null);
        _repositoryMock.Verify(x => x.AddAsync(It.IsAny<Employee>()), Times.Once);
        _repositoryMock.Verify(x => x.SaveChangesAsync(), Times.Once);
    }
}
