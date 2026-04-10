using Microsoft.EntityFrameworkCore;
using TaskManager.Api.Models;

namespace TaskManager.Api.Data;

public class TaskDbContext(DbContextOptions<TaskDbContext> options) : DbContext(options)
{
    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var task = modelBuilder.Entity<TaskItem>();

        task.ToTable("tasks");
        task.HasKey(item => item.Id);
        task.Property(item => item.Id).UseIdentityByDefaultColumn();
        task.Property(item => item.Title).HasMaxLength(200).IsRequired();
        task.Property(item => item.Description).HasMaxLength(2000);
        task.Property(item => item.Status).HasConversion<string>().HasMaxLength(32).IsRequired();
        task.Property(item => item.CreatedAt).IsRequired();
        task.Property(item => item.UpdatedAt).IsRequired();
    }
}
