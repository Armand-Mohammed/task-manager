using TaskStatusValue = TaskManager.Api.Models.TaskStatus;

namespace TaskManager.Api.Common;

public static class TaskStatusMapper
{
    public static bool TryParse(string? value, out TaskStatusValue status)
    {
        status = default;

        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        return value.Trim().ToLowerInvariant() switch
        {
            "todo" => Assign(TaskStatusValue.Todo, out status),
            "in_progress" => Assign(TaskStatusValue.InProgress, out status),
            "done" => Assign(TaskStatusValue.Done, out status),
            _ => false
        };
    }

    public static string ToApiValue(TaskStatusValue status) => status switch
    {
        TaskStatusValue.Todo => "todo",
        TaskStatusValue.InProgress => "in_progress",
        TaskStatusValue.Done => "done",
        _ => throw new ArgumentOutOfRangeException(nameof(status), status, "Unsupported task status.")
    };

    private static bool Assign(TaskStatusValue value, out TaskStatusValue status)
    {
        status = value;
        return true;
    }
}
