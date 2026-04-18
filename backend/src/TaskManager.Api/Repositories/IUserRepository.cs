using TaskManager.Api.Models;

namespace TaskManager.Api.Repositories;

public interface IUserRepository
{
    Task<AppUser?> GetByIdAsync(int id, CancellationToken cancellationToken);

    Task<AppUser?> GetByNormalizedEmailAsync(string normalizedEmail, CancellationToken cancellationToken);

    Task AddAsync(AppUser user, CancellationToken cancellationToken);
}
