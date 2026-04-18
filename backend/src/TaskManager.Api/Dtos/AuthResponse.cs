namespace TaskManager.Api.Dtos;

public sealed record AuthResponse(
    string AccessToken,
    DateTime ExpiresAt,
    AuthUserResponse User);
