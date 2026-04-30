using EMS.API.Controllers;
using EMS.API.Models;
using EMS.API.Services;
using Microsoft.AspNetCore.Mvc;
using Moq;

namespace EMS.Tests.Controllers;

[TestFixture]
public class EmployeesControllerTests
{
    [Test]
    public async Task GetById_WhenEmployeeExists_ReturnsOk()
    {
        var repositoryMock = new Mock<IEmployeeRepository>();
        repositoryMock.Setup(x => x.GetByIdAsync(1))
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
                JoinDate = DateTime.UtcNow,
                Status = "Active",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            });

        var controller = new EmployeesController(new EmployeeService(repositoryMock.Object));
        var result = await controller.GetById(1);

        Assert.That(result.Result, Is.TypeOf<OkObjectResult>());
    }

    [Test]
    public async Task GetById_WhenEmployeeDoesNotExist_ReturnsNotFound()
    {
        var repositoryMock = new Mock<IEmployeeRepository>();
        repositoryMock.Setup(x => x.GetByIdAsync(100)).ReturnsAsync((Employee?)null);

        var controller = new EmployeesController(new EmployeeService(repositoryMock.Object));
        var result = await controller.GetById(100);

        Assert.That(result.Result, Is.TypeOf<NotFoundObjectResult>());
    }
}
