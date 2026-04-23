using System.ComponentModel.DataAnnotations;

namespace TaskManager.Api.Dtos;

public class TaskListQueryRequest
{
    public string? Status { get; set; }

    [MaxLength(100, ErrorMessage = "Search cannot exceed 100 characters.")]
    public string? Search { get; set; }

    public string? SortBy { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Page must be at least 1.")]
    public int Page { get; set; } = 1;

    [Range(1, 50, ErrorMessage = "Page size must be between 1 and 50.")]
    public int PageSize { get; set; } = 6;
}
