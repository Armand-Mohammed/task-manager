using TaskManager.Api.Dtos;
using TaskItemModel = TaskManager.Api.Models.TaskItem;

namespace TaskManager.Api.Repositories;

public sealed record TaskListResult(
    IReadOnlyList<TaskItemModel> Items,
    int TotalItems,
    TaskStatusCountsResponse StatusCounts);
