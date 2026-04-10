namespace TaskManager.Api.Dtos;

public sealed record TaskItemResponse(
    int Id,
    string Title,
    string? Description,
    string Status,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    DateTime? DueDate);
