using EMS.API.DTOs;
using EMS.API.Models;
using Microsoft.EntityFrameworkCore;

namespace EMS.API.Services;

public class EmployeeService
{
    private readonly IEmployeeRepository _repository;

    public EmployeeService(IEmployeeRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResultDto<EmployeeResponseDto>> GetAllAsync(EmployeeQueryParams queryParams)
    {
        var query = _repository.Query();
        var search = queryParams.Search?.Trim().ToLower();
        var department = queryParams.Department?.Trim();
        var status = queryParams.Status?.Trim();
        var sortBy = (queryParams.SortBy ?? "name").Trim().ToLower();
        var sortDir = (queryParams.SortDir ?? "asc").Trim().ToLower();
        var page = queryParams.Page < 1 ? 1 : queryParams.Page;
        var pageSize = queryParams.PageSize < 1 ? 10 : queryParams.PageSize;

        if (pageSize > 100)
        {
            pageSize = 100;
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(x =>
                (x.FirstName + " " + x.LastName).ToLower().Contains(search) ||
                x.Email.ToLower().Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(department) && department != "All")
        {
            query = query.Where(x => x.Department == department);
        }

        if (!string.IsNullOrWhiteSpace(status) && status != "All")
        {
            query = query.Where(x => x.Status == status);
        }

        query = sortBy switch
        {
            "salary" => sortDir == "desc"
                ? query.OrderByDescending(x => x.Salary)
                : query.OrderBy(x => x.Salary),
            "joindate" => sortDir == "desc"
                ? query.OrderByDescending(x => x.JoinDate)
                : query.OrderBy(x => x.JoinDate),
            _ => sortDir == "desc"
                ? query.OrderByDescending(x => x.LastName).ThenByDescending(x => x.FirstName)
                : query.OrderBy(x => x.LastName).ThenBy(x => x.FirstName)
        };

        var totalCount = await query.CountAsync();
        var totalPages = totalCount == 0 ? 0 : (int)Math.Ceiling(totalCount / (double)pageSize);

        if (totalPages > 0 && page > totalPages)
        {
            page = totalPages;
        }

        var data = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(MapToResponse())
            .ToListAsync();

        return new PagedResultDto<EmployeeResponseDto>
        {
            Data = data,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            TotalPages = totalPages,
            HasNextPage = totalPages > 0 && page < totalPages,
            HasPrevPage = totalPages > 0 && page > 1
        };
    }

    public async Task<EmployeeResponseDto?> GetByIdAsync(int id)
    {
        var employee = await _repository.GetByIdAsync(id);
        return employee == null ? null : MapEmployee(employee);
    }

    public async Task<bool> EmailExistsAsync(string email, int? excludeId = null)
    {
        return await _repository.EmailExistsAsync(email, excludeId);
    }

    public async Task<EmployeeResponseDto> CreateAsync(EmployeeRequestDto dto)
    {
        var now = DateTime.UtcNow;
        var employee = new Employee
        {
            FirstName = dto.FirstName.Trim(),
            LastName = dto.LastName.Trim(),
            Email = dto.Email.Trim(),
            Phone = dto.Phone.Trim(),
            Department = dto.Department.Trim(),
            Designation = dto.Designation.Trim(),
            Salary = dto.Salary,
            JoinDate = DateTime.SpecifyKind(dto.JoinDate.Date, DateTimeKind.Utc),
            Status = dto.Status.Trim(),
            CreatedAt = now,
            UpdatedAt = now
        };

        await _repository.AddAsync(employee);
        await _repository.SaveChangesAsync();

        return MapEmployee(employee);
    }

    public async Task<EmployeeResponseDto?> UpdateAsync(int id, EmployeeRequestDto dto)
    {
        var employee = await _repository.GetByIdAsync(id);

        if (employee == null)
        {
            return null;
        }

        employee.FirstName = dto.FirstName.Trim();
        employee.LastName = dto.LastName.Trim();
        employee.Email = dto.Email.Trim();
        employee.Phone = dto.Phone.Trim();
        employee.Department = dto.Department.Trim();
        employee.Designation = dto.Designation.Trim();
        employee.Salary = dto.Salary;
        employee.JoinDate = DateTime.SpecifyKind(dto.JoinDate.Date, DateTimeKind.Utc);
        employee.Status = dto.Status.Trim();
        employee.UpdatedAt = DateTime.UtcNow;

        await _repository.SaveChangesAsync();

        return MapEmployee(employee);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var employee = await _repository.GetByIdAsync(id);

        if (employee == null)
        {
            return false;
        }

        await _repository.RemoveAsync(employee);
        await _repository.SaveChangesAsync();
        return true;
    }

    public async Task<DashboardSummaryDto> GetDashboardAsync()
    {
        var employees = _repository.Query();
        var totalEmployees = await employees.CountAsync();
        var activeCount = await employees.CountAsync(x => x.Status == "Active");
        var inactiveCount = await employees.CountAsync(x => x.Status == "Inactive");

        var departmentRows = await employees
            .GroupBy(x => x.Department)
            .Select(group => new
            {
                Department = group.Key,
                Count = group.Count()
            })
            .OrderBy(x => x.Department)
            .ToListAsync();

        var departmentBreakdown = departmentRows.Select(x => new DepartmentBreakdownDto
        {
            Department = x.Department,
            Count = x.Count,
            Percentage = totalEmployees == 0 ? 0 : Math.Round((decimal)x.Count * 100 / totalEmployees, 2)
        }).ToList();

        var recentEmployees = await employees
            .OrderByDescending(x => x.CreatedAt)
            .ThenByDescending(x => x.Id)
            .Take(5)
            .Select(MapToResponse())
            .ToListAsync();

        return new DashboardSummaryDto
        {
            TotalEmployees = totalEmployees,
            ActiveCount = activeCount,
            InactiveCount = inactiveCount,
            TotalDepartments = departmentRows.Count,
            DepartmentBreakdown = departmentBreakdown,
            RecentEmployees = recentEmployees
        };
    }

    private static EmployeeResponseDto MapEmployee(Employee employee)
    {
        return new EmployeeResponseDto
        {
            Id = employee.Id,
            FirstName = employee.FirstName,
            LastName = employee.LastName,
            Email = employee.Email,
            Phone = employee.Phone,
            Department = employee.Department,
            Designation = employee.Designation,
            Salary = employee.Salary,
            JoinDate = employee.JoinDate,
            Status = employee.Status,
            CreatedAt = employee.CreatedAt,
            UpdatedAt = employee.UpdatedAt
        };
    }

    private static System.Linq.Expressions.Expression<Func<Employee, EmployeeResponseDto>> MapToResponse()
    {
        return employee => new EmployeeResponseDto
        {
            Id = employee.Id,
            FirstName = employee.FirstName,
            LastName = employee.LastName,
            Email = employee.Email,
            Phone = employee.Phone,
            Department = employee.Department,
            Designation = employee.Designation,
            Salary = employee.Salary,
            JoinDate = employee.JoinDate,
            Status = employee.Status,
            CreatedAt = employee.CreatedAt,
            UpdatedAt = employee.UpdatedAt
        };
    }
}

