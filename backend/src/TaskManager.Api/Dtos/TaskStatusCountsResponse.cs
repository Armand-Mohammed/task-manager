namespace TaskManager.Api.Dtos;

public sealed record TaskStatusCountsResponse(
    int All,
    int Todo,
    int InProgress,
    int Done);
