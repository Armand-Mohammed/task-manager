using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace TaskManager.Api.Tests;

public class AuthApiTests
{
    private const string AuthRoute = "/api/v1/auth";

    [Fact]
    public async Task Register_CreatesUserAndReturnsToken_WhenPayloadIsValid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync($"{AuthRoute}/register", new AuthRequest("armand@example.com", "Password123!"));
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<AuthResponse>>();

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("User registered successfully.", payload.Message);
        Assert.False(string.IsNullOrWhiteSpace(payload.Data.AccessToken));
        Assert.True(payload.Data.ExpiresAt > DateTime.UtcNow);
        Assert.Equal("armand@example.com", payload.Data.User.Email);
    }

    [Fact]
    public async Task Register_ReturnsBadRequest_WhenEmailAlreadyExists()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        var request = new AuthRequest("armand@example.com", "Password123!");

        await client.PostAsJsonAsync($"{AuthRoute}/register", request);

        var response = await client.PostAsJsonAsync($"{AuthRoute}/register", request);
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Validation failed.", payload.Message);
        Assert.Equal(["A user with this email already exists."], payload.Errors!["email"]);
    }

    [Fact]
    public async Task Register_ReturnsBadRequest_WhenEmailIsInvalid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync($"{AuthRoute}/register", new AuthRequest("not-an-email", "Password123!"));
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Validation failed.", payload.Message);
        Assert.Contains("email", payload.Errors!.Keys);
    }

    [Fact]
    public async Task Login_ReturnsToken_WhenCredentialsAreValid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        var request = new AuthRequest("armand@example.com", "Password123!");

        await client.PostAsJsonAsync($"{AuthRoute}/register", request);

        var response = await client.PostAsJsonAsync($"{AuthRoute}/login", request);
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<AuthResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("User logged in successfully.", payload.Message);
        Assert.False(string.IsNullOrWhiteSpace(payload.Data.AccessToken));
        Assert.Equal("armand@example.com", payload.Data.User.Email);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenCredentialsAreInvalid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        await client.PostAsJsonAsync($"{AuthRoute}/register", new AuthRequest("armand@example.com", "Password123!"));

        var response = await client.PostAsJsonAsync($"{AuthRoute}/login", new AuthRequest("armand@example.com", "WrongPassword123!"));
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Invalid email or password.", payload.Message);
    }

    [Fact]
    public async Task GetMe_ReturnsUnauthorized_WhenTokenIsMissing()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        var response = await client.GetAsync($"{AuthRoute}/me");
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Authentication is required.", payload.Message);
    }

    [Fact]
    public async Task GetMe_ReturnsCurrentUser_WhenTokenIsValid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        var authResponse = await RegisterAsync(client, new AuthRequest("armand@example.com", "Password123!"));
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", authResponse.AccessToken);

        var response = await client.GetAsync($"{AuthRoute}/me");
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<AuthUserResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Current user retrieved successfully.", payload.Message);
        Assert.Equal(authResponse.User.Id, payload.Data.Id);
        Assert.Equal("armand@example.com", payload.Data.Email);
    }

    private static async Task<AuthResponse> RegisterAsync(HttpClient client, AuthRequest request)
    {
        var response = await client.PostAsJsonAsync($"{AuthRoute}/register", request);
        response.EnsureSuccessStatusCode();

        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<AuthResponse>>();
        return payload!.Data;
    }

    private sealed record AuthRequest(string Email, string Password);

    private sealed record ApiSuccessResponse<T>(string Message, T Data);

    private sealed record ApiErrorResponse(string Message, Dictionary<string, string[]>? Errors = null);

    private sealed record AuthResponse(string AccessToken, DateTime ExpiresAt, AuthUserResponse User);

    private sealed record AuthUserResponse(int Id, string Email);
}
