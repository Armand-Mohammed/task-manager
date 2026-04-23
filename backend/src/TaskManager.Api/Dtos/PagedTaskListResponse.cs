namespace TaskManager.Api.Dtos;

public sealed record PagedTaskListResponse(
    IReadOnlyList<TaskItemResponse> Items,
    int Page,
    int PageSize,
    int TotalItems,
    int TotalPages,
    TaskStatusCountsResponse StatusCounts);
