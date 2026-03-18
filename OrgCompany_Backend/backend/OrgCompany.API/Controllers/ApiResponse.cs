using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace OrgCompany.API.Controllers;

/// <summary>
/// Unified API response envelope for all endpoints.
/// </summary>
public class ApiResponse<T>
{
    public bool IsSuccess { get; init; }
    public T? Data { get; init; }
    public string? Message { get; init; }
    public IEnumerable<string>? Errors { get; init; }
    public DateTime Timestamp { get; init; } = DateTime.UtcNow;

    public static ApiResponse<T> Success(T data, string? message = null) => new()
    {
        IsSuccess = true,
        Data = data,
        Message = message
    };

    public static ApiResponse<T> Fail(string message, IEnumerable<string>? errors = null) => new()
    {
        IsSuccess = false,
        Message = message,
        Errors = errors
    };

    public static ApiResponse<T> Fail(string message, ModelStateDictionary modelState) => new()
    {
        IsSuccess = false,
        Message = message,
        Errors = modelState.Values
            .SelectMany(v => v.Errors)
            .Select(e => e.ErrorMessage)
    };
}
