using Microsoft.EntityFrameworkCore;
using TaskManager.Api.Data;
using TaskManager.Api.Dtos;
using TaskItemModel = TaskManager.Api.Models.TaskItem;
using TaskStatusValue = TaskManager.Api.Models.TaskStatus;

namespace TaskManager.Api.Repositories;

public class TaskRepository(TaskDbContext dbContext) : ITaskRepository
{
    public async Task<TaskListResult> GetAllAsync(TaskListQuery query, CancellationToken cancellationToken)
    {
        var baseQuery = dbContext.Tasks
            .AsNoTracking()
            .Where(task => task.UserId == query.UserId)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var searchTerm = query.Search.Trim().ToLower();
            baseQuery = baseQuery.Where(task =>
                task.Title.ToLower().Contains(searchTerm) ||
                (task.Description != null && task.Description.ToLower().Contains(searchTerm)));
        }

        var statusCounts = await BuildStatusCountsAsync(baseQuery, cancellationToken);
        var filteredQuery = ApplyStatusFilter(baseQuery, query.Status);
        var totalItems = await filteredQuery.CountAsync(cancellationToken);
        var items = await ApplySorting(filteredQuery, query.SortBy)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return new TaskListResult(items, totalItems, statusCounts);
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

    private static IQueryable<TaskItemModel> ApplyStatusFilter(IQueryable<TaskItemModel> query, TaskStatusValue? status) =>
        status.HasValue ? query.Where(task => task.Status == status.Value) : query;

    private static IQueryable<TaskItemModel> ApplySorting(IQueryable<TaskItemModel> query, string sortBy) => sortBy switch
    {
        "title" => query.OrderBy(task => task.Title).ThenByDescending(task => task.CreatedAt),
        "dueDate" => query.OrderBy(task => task.DueDate == null).ThenBy(task => task.DueDate).ThenByDescending(task => task.CreatedAt),
        _ => query.OrderByDescending(task => task.CreatedAt)
    };

    private static async Task<TaskStatusCountsResponse> BuildStatusCountsAsync(
        IQueryable<TaskItemModel> query,
        CancellationToken cancellationToken)
    {
        var groupedCounts = await query
            .GroupBy(task => task.Status)
            .Select(group => new { group.Key, Count = group.Count() })
            .ToListAsync(cancellationToken);

        var todo = groupedCounts.FirstOrDefault(item => item.Key == TaskStatusValue.Todo)?.Count ?? 0;
        var inProgress = groupedCounts.FirstOrDefault(item => item.Key == TaskStatusValue.InProgress)?.Count ?? 0;
        var done = groupedCounts.FirstOrDefault(item => item.Key == TaskStatusValue.Done)?.Count ?? 0;

        return new TaskStatusCountsResponse(todo + inProgress + done, todo, inProgress, done);
    }
}
