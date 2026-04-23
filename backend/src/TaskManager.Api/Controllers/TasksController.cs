using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManager.Api.Common;
using TaskManager.Api.Dtos;
using TaskManager.Api.Services;

namespace TaskManager.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/tasks")]
public class TasksController(ITaskService taskService) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(ApiSuccessResponse<PagedTaskListResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetTasks([FromQuery] TaskListQueryRequest request, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new ApiErrorResponse("Authentication is required."));
        }

        var result = await taskService.GetTasksAsync(userId, request, cancellationToken);
        return ToActionResult(result, "Tasks retrieved successfully.");
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ApiSuccessResponse<TaskItemResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetTaskById(int id, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new ApiErrorResponse("Authentication is required."));
        }

        var result = await taskService.GetTaskByIdAsync(userId, id, cancellationToken);
        return ToActionResult(result, "Task retrieved successfully.");
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiSuccessResponse<TaskItemResponse>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> CreateTask([FromBody] CreateTaskRequest request, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new ApiErrorResponse("Authentication is required."));
        }

        var result = await taskService.CreateTaskAsync(userId, request, cancellationToken);
        if (!result.IsSuccess)
        {
            return ToErrorResult(result.Error!);
        }

        return CreatedAtAction(
            nameof(GetTaskById),
            new { id = result.Data!.Id },
            new ApiSuccessResponse<TaskItemResponse>("Task created successfully.", result.Data));
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ApiSuccessResponse<TaskItemResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateTask(int id, [FromBody] UpdateTaskRequest request, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new ApiErrorResponse("Authentication is required."));
        }

        var result = await taskService.UpdateTaskAsync(userId, id, request, cancellationToken);
        return ToActionResult(result, "Task updated successfully.");
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(typeof(ApiSuccessResponse<object?>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteTask(int id, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var userId))
        {
            return Unauthorized(new ApiErrorResponse("Authentication is required."));
        }

        var result = await taskService.DeleteTaskAsync(userId, id, cancellationToken);
        if (!result.IsSuccess)
        {
            return ToErrorResult(result.Error!);
        }

        return Ok(new ApiSuccessResponse<object?>("Task deleted successfully.", null));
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

    private bool TryGetCurrentUserId(out int userId) =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
}
