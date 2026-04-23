using TaskManager.Api.Common;
using TaskManager.Api.Dtos;

namespace TaskManager.Api.Services;

public interface ITaskService
{
    Task<ServiceResult<PagedTaskListResponse>> GetTasksAsync(int userId, TaskListQueryRequest request, CancellationToken cancellationToken);

    Task<ServiceResult<TaskItemResponse>> GetTaskByIdAsync(int userId, int id, CancellationToken cancellationToken);

    Task<ServiceResult<TaskItemResponse>> CreateTaskAsync(int userId, CreateTaskRequest request, CancellationToken cancellationToken);

    Task<ServiceResult<TaskItemResponse>> UpdateTaskAsync(int userId, int id, UpdateTaskRequest request, CancellationToken cancellationToken);

    Task<ServiceResult> DeleteTaskAsync(int userId, int id, CancellationToken cancellationToken);
}
