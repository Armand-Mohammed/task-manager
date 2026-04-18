using TaskItemModel = TaskManager.Api.Models.TaskItem;
using TaskStatusValue = TaskManager.Api.Models.TaskStatus;

namespace TaskManager.Api.Repositories;

public interface ITaskRepository
{
    Task<IReadOnlyList<TaskItemModel>> GetAllAsync(int userId, TaskStatusValue? status, CancellationToken cancellationToken);

    Task<TaskItemModel?> GetByIdAsync(int userId, int id, CancellationToken cancellationToken);

    Task AddAsync(TaskItemModel taskItem, CancellationToken cancellationToken);

    Task UpdateAsync(TaskItemModel taskItem, CancellationToken cancellationToken);

    Task DeleteAsync(TaskItemModel taskItem, CancellationToken cancellationToken);
}
