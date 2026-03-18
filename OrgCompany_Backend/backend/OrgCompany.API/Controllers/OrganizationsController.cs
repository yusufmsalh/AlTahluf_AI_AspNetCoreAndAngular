using Microsoft.AspNetCore.Mvc;
using OrgCompany.Application.DTOs;
using OrgCompany.Application.Interfaces;

namespace OrgCompany.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class OrganizationsController : ControllerBase
{
    private readonly IOrganizationService _service;
    private readonly ILogger<OrganizationsController> _logger;

    public OrganizationsController(IOrganizationService service, ILogger<OrganizationsController> logger)
    {
        _service = service;
        _logger = logger;
    }

    /// <summary>Get all organizations (lightweight, for dropdowns)</summary>
    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IEnumerable<OrganizationDto>>), 200)]
    public async Task<IActionResult> GetAll()
    {
        var result = await _service.GetAllAsync();
        return Ok(ApiResponse<IEnumerable<OrganizationDto>>.Success(result));
    }

    /// <summary>Get a single organization by ID</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<OrganizationDto>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetById(int id)
    {
        var org = await _service.GetByIdAsync(id);
        if (org is null)
            return NotFound(ApiResponse<OrganizationDto>.Fail($"Organization with ID {id} was not found."));

        return Ok(ApiResponse<OrganizationDto>.Success(org));
    }

    /// <summary>Search organizations with filtering, sorting and pagination</summary>
    [HttpGet("search")]
    [ProducesResponseType(typeof(ApiResponse<PagedResult<OrganizationDto>>), 200)]
    public async Task<IActionResult> Search([FromQuery] OrganizationSearchDto searchDto)
    {
        _logger.LogDebug("Searching organizations: name={Name}, code={Code}, country={Country}",
            searchDto.Name, searchDto.Code, searchDto.Country);

        var result = await _service.SearchAsync(searchDto);
        return Ok(ApiResponse<PagedResult<OrganizationDto>>.Success(result));
    }

    /// <summary>Create a new organization</summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<OrganizationDto>), 201)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Create([FromBody] CreateOrganizationDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<OrganizationDto>.Fail("Invalid request data.", ModelState));

        var created = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id },
            ApiResponse<OrganizationDto>.Success(created, "Organization saved successfully."));
    }

    /// <summary>Update an existing organization</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<OrganizationDto>), 200)]
    [ProducesResponseType(400)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateOrganizationDto dto)
    {
        if (id != dto.Id)
            return BadRequest(ApiResponse<OrganizationDto>.Fail("Route ID does not match body ID."));

        if (!ModelState.IsValid)
            return BadRequest(ApiResponse<OrganizationDto>.Fail("Invalid request data.", ModelState));

        var updated = await _service.UpdateAsync(dto);
        return Ok(ApiResponse<OrganizationDto>.Success(updated, "Organization updated successfully."));
    }

    /// <summary>Delete an organization by ID</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        return Ok(ApiResponse<bool>.Success(true, "Organization deleted successfully."));
    }
}
