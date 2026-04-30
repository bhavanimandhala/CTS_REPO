using EMS.API.DTOs;
using EMS.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Viewer")]
public class EmployeesController : ControllerBase
{
    private readonly EmployeeService _employeeService;

    public EmployeesController(EmployeeService employeeService)
    {
        _employeeService = employeeService;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResultDto<EmployeeResponseDto>>> GetAll([FromQuery] EmployeeQueryParams queryParams)
    {
        var result = await _employeeService.GetAllAsync(queryParams);
        return Ok(result);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<EmployeeResponseDto>> GetById(int id)
    {
        var employee = await _employeeService.GetByIdAsync(id);

        if (employee == null)
        {
            return NotFound(new { message = "Employee not found." });
        }

        return Ok(employee);
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardSummaryDto>> GetDashboard()
    {
        var result = await _employeeService.GetDashboardAsync();
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<EmployeeResponseDto>> Create([FromBody] EmployeeRequestDto request)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        if (await _employeeService.EmailExistsAsync(request.Email))
        {
            return Conflict(new
            {
                message = "Email already exists.",
                errors = new Dictionary<string, string[]>
                {
                    ["email"] = ["This email address is already registered."]
                }
            });
        }

        var employee = await _employeeService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = employee.Id }, employee);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<EmployeeResponseDto>> Update(int id, [FromBody] EmployeeRequestDto request)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        if (await _employeeService.EmailExistsAsync(request.Email, id))
        {
            return Conflict(new
            {
                message = "Email already exists.",
                errors = new Dictionary<string, string[]>
                {
                    ["email"] = ["This email address is already registered."]
                }
            });
        }

        var employee = await _employeeService.UpdateAsync(id, request);

        if (employee == null)
        {
            return NotFound(new { message = "Employee not found." });
        }

        return Ok(employee);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _employeeService.DeleteAsync(id);

        if (!deleted)
        {
            return NotFound(new { message = "Employee not found." });
        }

        return Ok(new { message = "Employee deleted successfully." });
    }
}
