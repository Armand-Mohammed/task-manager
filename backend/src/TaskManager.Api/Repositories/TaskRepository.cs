using Microsoft.EntityFrameworkCore;
using TaskManager.Api.Data;
using TaskItemModel = TaskManager.Api.Models.TaskItem;
using TaskStatusValue = TaskManager.Api.Models.TaskStatus;

namespace TaskManager.Api.Repositories;

public class TaskRepository(TaskDbContext dbContext) : ITaskRepository
{
    public async Task<IReadOnlyList<TaskItemModel>> GetAllAsync(int userId, TaskStatusValue? status, CancellationToken cancellationToken)
    {
        var query = dbContext.Tasks
            .AsNoTracking()
            .Where(task => task.UserId == userId)
            .OrderBy(task => task.Id)
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(task => task.Status == status.Value);
        }

        return await query.ToListAsync(cancellationToken);
    }

    public Task<TaskItemModel?> GetByIdAsync(int userId, int id, CancellationToken cancellationToken) =>
        dbContext.Tasks.SingleOrDefaultAsync(task => task.UserId == userId && task.Id == id, cancellationToken);

    public async Task AddAsync(TaskItemModel taskItem, CancellationToken cancellationToken)
    {
        await dbContext.Tasks.AddAsync(taskItem, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(TaskItemModel taskItem, CancellationToken cancellationToken)
    {
        dbContext.Tasks.Update(taskItem);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(TaskItemModel taskItem, CancellationToken cancellationToken)
    {
        dbContext.Tasks.Remove(taskItem);
        await dbContext.SaveChangesAsync(cancellationToken);
    }
}
