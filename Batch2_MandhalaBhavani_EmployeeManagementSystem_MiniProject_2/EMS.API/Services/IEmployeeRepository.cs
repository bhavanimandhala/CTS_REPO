using EMS.API.Models;

namespace EMS.API.Services;

public interface IEmployeeRepository
{
    IQueryable<Employee> Query();
    Task<Employee?> GetByIdAsync(int id);
    Task AddAsync(Employee employee);
    Task RemoveAsync(Employee employee);
    Task<bool> EmailExistsAsync(string email, int? excludeId = null);
    Task SaveChangesAsync();
}
