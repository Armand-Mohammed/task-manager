using Microsoft.EntityFrameworkCore;
using TaskManager.Api.Models;

namespace TaskManager.Api.Data;

public class TaskDbContext(DbContextOptions<TaskDbContext> options) : DbContext(options)
{
    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    public DbSet<AppUser> Users => Set<AppUser>();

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
        task.Property(item => item.UserId).IsRequired();
        task.HasOne(item => item.User)
            .WithMany()
            .HasForeignKey(item => item.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        var user = modelBuilder.Entity<AppUser>();

        user.ToTable("users");
        user.HasKey(item => item.Id);
        user.Property(item => item.Id).UseIdentityByDefaultColumn();
        user.Property(item => item.Email).HasMaxLength(320).IsRequired();
        user.Property(item => item.NormalizedEmail).HasMaxLength(320).IsRequired();
        user.HasIndex(item => item.NormalizedEmail).IsUnique();
        user.Property(item => item.PasswordHash).HasMaxLength(512).IsRequired();
        user.Property(item => item.CreatedAt).IsRequired();
    }
}
