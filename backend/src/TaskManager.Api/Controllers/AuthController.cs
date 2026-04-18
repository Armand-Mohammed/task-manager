using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManager.Api.Common;
using TaskManager.Api.Dtos;
using TaskManager.Api.Services;

namespace TaskManager.Api.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("register")]
    [ProducesResponseType(typeof(ApiSuccessResponse<AuthResponse>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request, CancellationToken cancellationToken)
    {
        var result = await authService.RegisterAsync(request, cancellationToken);
        if (!result.IsSuccess)
        {
            return ToErrorResult(result.Error!);
        }

        return StatusCode(StatusCodes.Status201Created, new ApiSuccessResponse<AuthResponse>("User registered successfully.", result.Data!));
    }

    [HttpPost("login")]
    [ProducesResponseType(typeof(ApiSuccessResponse<AuthResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
    {
        var result = await authService.LoginAsync(request, cancellationToken);
        return ToActionResult(result, "User logged in successfully.");
    }

    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType(typeof(ApiSuccessResponse<AuthUserResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetMe(CancellationToken cancellationToken)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(userIdValue, out var userId))
        {
            return Unauthorized(new ApiErrorResponse("Authentication is required."));
        }

        var result = await authService.GetCurrentUserAsync(userId, cancellationToken);
        return ToActionResult(result, "Current user retrieved successfully.");
    }

    private IActionResult ToActionResult<T>(ServiceResult<T> result, string successMessage)
    {
        if (!result.IsSuccess)
        {
            return ToErrorResult(result.Error!);
        }

        return Ok(new ApiSuccessResponse<T>(successMessage, result.Data!));
    }

    private IActionResult ToErrorResult(ServiceError error) => error.Type switch
    {
        ServiceErrorType.NotFound => NotFound(new ApiErrorResponse(error.Message)),
        ServiceErrorType.Unauthorized => Unauthorized(new ApiErrorResponse(error.Message)),
        ServiceErrorType.Validation => BadRequest(new ApiErrorResponse(error.Message, error.Errors)),
        _ => StatusCode(StatusCodes.Status500InternalServerError, new ApiErrorResponse("An unexpected error occurred."))
    };
}
