using EMS.API.Data;
using EMS.API.DTOs;
using EMS.API.Models;
using EMS.API.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;

namespace EMS.Tests.Services;

[TestFixture]
public class AuthServiceTests
{
    private AppDbContext _context = null!;
    private Mock<IConfiguration> _configurationMock = null!;

    [SetUp]
    public void Setup()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        _context = new AppDbContext(options);
        _context.Database.EnsureDeleted();
        _context.Database.EnsureCreated();

        _configurationMock = new Mock<IConfiguration>();
        _configurationMock.Setup(x => x["Jwt:Key"]).Returns("ThisIsATestSecretKeyForEmployeeManagement12345");
        _configurationMock.Setup(x => x["Jwt:Issuer"]).Returns("EMS.API");
        _configurationMock.Setup(x => x["Jwt:Audience"]).Returns("EMS.Client");
        _configurationMock.Setup(x => x["Jwt:ExpiryHours"]).Returns("8");
    }

    [TearDown]
    public void TearDown()
    {
        _context.Dispose();
    }

    [Test]
    public async Task LoginAsync_ValidCredentials_ReturnsToken()
    {
        var service = new AuthService(_context, _configurationMock.Object);
        var result = await service.LoginAsync(new LoginRequestDto { Username = "admin", Password = "admin123" });

        Assert.That(result.Success, Is.True);
        Assert.That(result.Token, Is.Not.Empty);
    }

    [Test]
    public async Task LoginAsync_WrongPassword_ReturnsFailure()
    {
        var service = new AuthService(_context, _configurationMock.Object);
        var result = await service.LoginAsync(new LoginRequestDto { Username = "admin", Password = "wrongpass" });

        Assert.That(result.Success, Is.False);
    }

    [Test]
    public async Task RegisterAsync_DuplicateUsername_ReturnsFailure()
    {
        var service = new AuthService(_context, _configurationMock.Object);
        var result = await service.RegisterAsync(new RegisterRequestDto { Username = "ADMIN", Password = "admin123", Role = "Admin" });

        Assert.That(result.Success, Is.False);
    }

    [Test]
    public void GenerateToken_ReturnsNonEmptyString()
    {
        var service = new AuthService(_context, _configurationMock.Object);
        var token = service.GenerateToken(new AppUser { Id = 10, Username = "viewer", Role = "Viewer", PasswordHash = "hash" });

        Assert.That(token, Is.Not.Empty);
    }
}
