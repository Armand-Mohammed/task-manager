using TaskManager.Api.Common;
using TaskManager.Api.Dtos;
using TaskManager.Api.Models;
using TaskManager.Api.Repositories;

namespace TaskManager.Api.Services;

public class AuthService(
    IUserRepository userRepository,
    IPasswordHashingService passwordHashingService,
    ITokenService tokenService) : IAuthService
{
    public async Task<ServiceResult<AuthResponse>> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeEmail(request.Email);
        var existingUser = await userRepository.GetByNormalizedEmailAsync(normalizedEmail, cancellationToken);
        if (existingUser is not null)
        {
            return ServiceResult<AuthResponse>.Failure(ValidationError("email", "A user with this email already exists."));
        }

        var user = new AppUser
        {
            Email = request.Email.Trim(),
            NormalizedEmail = normalizedEmail,
            PasswordHash = passwordHashingService.HashPassword(request.Password),
            CreatedAt = DateTime.UtcNow
        };

        await userRepository.AddAsync(user, cancellationToken);

        return ServiceResult<AuthResponse>.Success(tokenService.CreateToken(user));
    }

    public async Task<ServiceResult<AuthResponse>> LoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByNormalizedEmailAsync(NormalizeEmail(request.Email), cancellationToken);
        if (user is null || !passwordHashingService.VerifyPassword(request.Password, user.PasswordHash))
        {
            return ServiceResult<AuthResponse>.Failure(new ServiceError(ServiceErrorType.Unauthorized, "Invalid email or password."));
        }

        return ServiceResult<AuthResponse>.Success(tokenService.CreateToken(user));
    }

    public async Task<ServiceResult<AuthUserResponse>> GetCurrentUserAsync(int userId, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return ServiceResult<AuthUserResponse>.Failure(new ServiceError(ServiceErrorType.NotFound, "User was not found."));
        }

        return ServiceResult<AuthUserResponse>.Success(new AuthUserResponse(user.Id, user.Email));
    }

    private static string NormalizeEmail(string email) => email.Trim().ToUpperInvariant();

    private static ServiceError ValidationError(string key, string message) =>
        new(ServiceErrorType.Validation, "Validation failed.", new Dictionary<string, string[]>
        {
            [key] = [message]
        });
}
