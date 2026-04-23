using TaskManager.Api.Common;
using TaskManager.Api.Dtos;
using TaskManager.Api.Repositories;
using TaskItemModel = TaskManager.Api.Models.TaskItem;
using TaskStatusValue = TaskManager.Api.Models.TaskStatus;

namespace TaskManager.Api.Services;

public class TaskService(ITaskRepository taskRepository) : ITaskService
{
    public async Task<ServiceResult<PagedTaskListResponse>> GetTasksAsync(int userId, TaskListQueryRequest request, CancellationToken cancellationToken)
    {
        TaskStatusValue parsedStatus = default;
        var normalizedSearch = NormalizeSearch(request.Search);
        var normalizedSortBy = NormalizeSortBy(request.SortBy);

        if (!string.IsNullOrWhiteSpace(request.Status) && !TaskStatusMapper.TryParse(request.Status, out parsedStatus))
        {
            return ServiceResult<PagedTaskListResponse>.Failure(ValidationError("status", "Status must be one of: todo, in_progress, done."));
        }

        if (normalizedSortBy is null)
        {
            return ServiceResult<PagedTaskListResponse>.Failure(ValidationError("sortBy", "Sort must be one of: createdAt, dueDate, title."));
        }

        TaskStatusValue? filter = string.IsNullOrWhiteSpace(request.Status) ? null : parsedStatus;
        var result = await taskRepository.GetAllAsync(
            new TaskListQuery(userId, filter, normalizedSearch, normalizedSortBy, request.Page, request.PageSize),
            cancellationToken);
        var totalPages = result.TotalItems == 0 ? 0 : (int)Math.Ceiling(result.TotalItems / (double)request.PageSize);

        return ServiceResult<PagedTaskListResponse>.Success(new PagedTaskListResponse(
            result.Items.Select(MapToResponse).ToList(),
            request.Page,
            request.PageSize,
            result.TotalItems,
            totalPages,
            result.StatusCounts));
    }

    public async Task<ServiceResult<TaskItemResponse>> GetTaskByIdAsync(int userId, int id, CancellationToken cancellationToken)
    {
        var taskItem = await taskRepository.GetByIdAsync(userId, id, cancellationToken);
        if (taskItem is null)
        {
            return ServiceResult<TaskItemResponse>.Failure(new ServiceError(ServiceErrorType.NotFound, $"Task with id {id} was not found."));
        }

        return ServiceResult<TaskItemResponse>.Success(MapToResponse(taskItem));
    }

    public async Task<ServiceResult<TaskItemResponse>> CreateTaskAsync(int userId, CreateTaskRequest request, CancellationToken cancellationToken)
    {
        var validation = Validate(request.Title, request.Description, request.Status);
        if (validation is not null)
        {
            return ServiceResult<TaskItemResponse>.Failure(validation);
        }

        TaskStatusMapper.TryParse(request.Status, out var status);
        var utcNow = DateTime.UtcNow;

        var taskItem = new TaskItemModel
        {
            Title = request.Title.Trim(),
            Description = NormalizeDescription(request.Description),
            Status = status,
            CreatedAt = utcNow,
            UpdatedAt = utcNow,
            DueDate = NormalizeUtcDate(request.DueDate),
            UserId = userId
        };

        await taskRepository.AddAsync(taskItem, cancellationToken);

        return ServiceResult<TaskItemResponse>.Success(MapToResponse(taskItem));
    }

    public async Task<ServiceResult<TaskItemResponse>> UpdateTaskAsync(int userId, int id, UpdateTaskRequest request, CancellationToken cancellationToken)
    {
        var existingTask = await taskRepository.GetByIdAsync(userId, id, cancellationToken);
        if (existingTask is null)
        {
            return ServiceResult<TaskItemResponse>.Failure(new ServiceError(ServiceErrorType.NotFound, $"Task with id {id} was not found."));
        }

        var validation = Validate(request.Title, request.Description, request.Status);
        if (validation is not null)
        {
            return ServiceResult<TaskItemResponse>.Failure(validation);
        }

        TaskStatusMapper.TryParse(request.Status, out var status);

        existingTask.Title = request.Title.Trim();
        existingTask.Description = NormalizeDescription(request.Description);
        existingTask.Status = status;
        existingTask.DueDate = NormalizeUtcDate(request.DueDate);
        existingTask.UpdatedAt = DateTime.UtcNow;

        await taskRepository.UpdateAsync(existingTask, cancellationToken);

        return ServiceResult<TaskItemResponse>.Success(MapToResponse(existingTask));
    }

    public async Task<ServiceResult> DeleteTaskAsync(int userId, int id, CancellationToken cancellationToken)
    {
        var existingTask = await taskRepository.GetByIdAsync(userId, id, cancellationToken);
        if (existingTask is null)
        {
            return ServiceResult.Failure(new ServiceError(ServiceErrorType.NotFound, $"Task with id {id} was not found."));
        }

        await taskRepository.DeleteAsync(existingTask, cancellationToken);
        return ServiceResult.Success();
    }

    private static ServiceError? Validate(string title, string? description, string status)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(title))
        {
            errors["title"] = ["Title cannot be empty or whitespace."];
        }

        if (!TaskStatusMapper.TryParse(status, out var parsedStatus))
        {
            errors["status"] = ["Status must be one of: todo, in_progress, done."];
        }
        else if (parsedStatus == TaskStatusValue.Todo && string.IsNullOrWhiteSpace(description))
        {
            errors["description"] = ["Description is required when status is todo."];
        }

        return errors.Count == 0
            ? null
            : new ServiceError(ServiceErrorType.Validation, "Validation failed.", errors);
    }

    private static string? NormalizeDescription(string? description) =>
        string.IsNullOrWhiteSpace(description) ? null : description.Trim();

    private static DateTime? NormalizeUtcDate(DateTime? value)
    {
        if (!value.HasValue)
        {
            return null;
        }

        return value.Value.Kind switch
        {
            DateTimeKind.Utc => value.Value,
            DateTimeKind.Local => value.Value.ToUniversalTime(),
            DateTimeKind.Unspecified => DateTime.SpecifyKind(value.Value, DateTimeKind.Utc),
            _ => value.Value
        };
    }

    private static TaskItemResponse MapToResponse(TaskItemModel taskItem) =>
        new(
            taskItem.Id,
            taskItem.Title,
            taskItem.Description,
            TaskStatusMapper.ToApiValue(taskItem.Status),
            taskItem.CreatedAt,
            taskItem.UpdatedAt,
            taskItem.DueDate);

    private static string? NormalizeSearch(string? search) =>
        string.IsNullOrWhiteSpace(search) ? null : search.Trim();

    private static string? NormalizeSortBy(string? sortBy)
    {
        if (string.IsNullOrWhiteSpace(sortBy))
        {
            return "createdAt";
        }

        return sortBy.Trim() switch
        {
            "createdAt" => "createdAt",
            "dueDate" => "dueDate",
            "title" => "title",
            _ => null
        };
    }

    private static ServiceError ValidationError(string key, string message) =>
        new(ServiceErrorType.Validation, "Validation failed.", new Dictionary<string, string[]>
        {
            [key] = [message]
        });
}
