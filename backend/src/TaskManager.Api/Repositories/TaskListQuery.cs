using TaskStatusValue = TaskManager.Api.Models.TaskStatus;

namespace TaskManager.Api.Repositories;

public sealed record TaskListQuery(
    int UserId,
    TaskStatusValue? Status,
    string? Search,
    string SortBy,
    int Page,
    int PageSize);
