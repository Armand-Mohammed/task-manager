using TaskManager.Api.Dtos;
using TaskManager.Api.Models;

namespace TaskManager.Api.Services;

public interface ITokenService
{
    AuthResponse CreateToken(AppUser user);
}
