using TaskManager.Api.Common;
using TaskManager.Api.Dtos;

namespace TaskManager.Api.Services;

public interface ITaskService
{
    Task<ServiceResult<IReadOnlyList<TaskItemResponse>>> GetTasksAsync(string? status, CancellationToken cancellationToken);

    Task<ServiceResult<TaskItemResponse>> GetTaskByIdAsync(int id, CancellationToken cancellationToken);

    Task<ServiceResult<TaskItemResponse>> CreateTaskAsync(CreateTaskRequest request, CancellationToken cancellationToken);

    Task<ServiceResult<TaskItemResponse>> UpdateTaskAsync(int id, UpdateTaskRequest request, CancellationToken cancellationToken);

    Task<ServiceResult> DeleteTaskAsync(int id, CancellationToken cancellationToken);
}
