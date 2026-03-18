using Microsoft.AspNetCore.Mvc;
using OrgCompany.Application.DTOs;
using OrgCompany.Application.Interfaces;

namespace OrgCompany.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class CompaniesController : ControllerBase
{
    private readonly ICompanyService _service;
    private readonly ILogger<CompaniesController> _logger;

    public CompaniesController(ICompanyService service, ILogger<CompaniesController> logger)
    {
        _service = service;
        _logger = logger;
    }

    /// <summary>Get a single company by ID</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<CompanyDto>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetById(int id)
    {
        var company = await _service.GetByIdAsync(id);
        if (company is null)
            return NotFound(ApiResponse<CompanyDto>.Fail($"Company with ID {id} was not found."));

        return Ok(ApiResponse<CompanyDto>.Success(company));
    }

    /// <summary>Search companies with filtering, sorting and pagination</summary>
    [HttpGet("search")]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<CompanyDto>>), 200)]
    public async Task<IActionResult> Search([FromQuery] CompanySearchDto searchDto)
    {
        _logger.LogDebug("Searching companies: orgId={OrgId}, name={Name}, code={Code}",
            searchDto.OrganizationId, searchDto.Name, searchDto.Code);

        var result = await _service.SearchAsync(searchDto);
        return Ok(ApiResponse<PagedResult<CompanyDto>>.Success(result));
    }

    /// <summary>Create a new company</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<CompanyDto>), 201)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Create([FromBody] CreateCompanyDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<CompanyDto>.Fail("Invalid request data.", ModelState));

        var created = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id },
            ApiResponse<CompanyDto>.Success(created, "Company saved successfully."));
    }

    /// <summary>Update an existing company</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<CompanyDto>), 200)]
    [ProducesResponseType(400)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCompanyDto dto)
    {
        if (id != dto.Id)
            return BadRequest(ApiResponse<CompanyDto>.Fail("Route ID does not match body ID."));

        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<CompanyDto>.Fail("Invalid request data.", ModelState));

        var updated = await _service.UpdateAsync(dto);
        return Ok(ApiResponse<CompanyDto>.Success(updated, "Company updated successfully."));
    }

    /// <summary>Delete a company by ID</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Success(true, "Company deleted successfully."));
    }
}
