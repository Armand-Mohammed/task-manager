using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace TaskManager.Api.Tests;

public class TasksApiTests
{
    private const string TasksRoute = "/api/v1/tasks";

    [Fact]
    public async Task GetTasks_ReturnsEmptyList_WhenNoTasksExist()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.GetAsync(TasksRoute);
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<PagedTaskListResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Tasks retrieved successfully.", payload.Message);
        Assert.Empty(payload.Data.Items);
        Assert.Equal(0, payload.Data.TotalItems);
    }

    [Fact]
    public async Task GetTasks_ReturnsFilteredTasks_WhenStatusFilterIsProvided()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Write docs", "Document the API", "todo", null));
        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Ship feature", "Move task forward", "in_progress", null));

        var response = await client.GetAsync($"{TasksRoute}?status=todo");
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<PagedTaskListResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Single(payload.Data.Items);
        Assert.Equal("todo", payload.Data.Items[0].Status);
    }

    [Fact]
    public async Task GetTasks_ReturnsBadRequest_WhenStatusFilterIsInvalid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.GetAsync($"{TasksRoute}?status=blocked");
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Validation failed.", payload.Message);
        Assert.Equal(["Status must be one of: todo, in_progress, done."], payload.Errors!["status"]);
    }

    [Fact]
    public async Task GetTaskById_ReturnsTask_WhenTaskExists()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var createdTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Build backend", "Create CRUD endpoints", "todo", null));

        var response = await client.GetAsync($"{TasksRoute}/{createdTask.Id}");
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<TaskItemResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal(createdTask.Id, payload.Data.Id);
    }

    [Fact]
    public async Task GetTaskById_ReturnsNotFound_WhenTaskDoesNotExist()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.GetAsync($"{TasksRoute}/999");
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Task with id 999 was not found.", payload.Message);
    }

    [Fact]
    public async Task PostTask_CreatesTask_WhenPayloadIsValid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");
        var dueDate = new DateTime(2026, 04, 15, 12, 00, 00, DateTimeKind.Utc);

        var response = await client.PostAsJsonAsync(TasksRoute, new CreateOrUpdateTaskRequest("Build API", "Implement CRUD routes", "todo", dueDate));
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<TaskItemResponse>>();

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Task created successfully.", payload.Message);
        Assert.Equal("Build API", payload.Data.Title);
        Assert.Equal("todo", payload.Data.Status);
        Assert.Equal(dueDate, payload.Data.DueDate);
        Assert.True(payload.Data.CreatedAt.Kind == DateTimeKind.Utc);
        Assert.True(payload.Data.UpdatedAt.Kind == DateTimeKind.Utc);
    }

    [Fact]
    public async Task PostTask_ReturnsBadRequest_WhenTitleIsMissing()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.PostAsJsonAsync(TasksRoute, new { description = "Missing title", status = "todo" });
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Validation failed.", payload.Message);
        Assert.Contains("title", payload.Errors!.Keys);
    }

    [Fact]
    public async Task PostTask_ReturnsBadRequest_WhenTodoTaskHasNoDescription()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.PostAsJsonAsync(TasksRoute, new CreateOrUpdateTaskRequest("Write tests", null, "todo", null));
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal(["Description is required when status is todo."], payload.Errors!["description"]);
    }

    [Fact]
    public async Task PutTask_UpdatesTaskAndRefreshesUpdatedAt_WhenPayloadIsValid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var createdTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Review UI", "Review the pending UI work", "todo", null));

        await Task.Delay(25);

        var response = await client.PutAsJsonAsync($"{TasksRoute}/{createdTask.Id}", new CreateOrUpdateTaskRequest("Review UI", "UI review completed", "done", null));
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<TaskItemResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal(createdTask.Id, payload.Data.Id);
        Assert.Equal("done", payload.Data.Status);
        Assert.Equal(createdTask.CreatedAt, payload.Data.CreatedAt);
        Assert.True(payload.Data.UpdatedAt > createdTask.UpdatedAt);
    }

    [Fact]
    public async Task PutTask_ReturnsNotFound_WhenTaskDoesNotExist()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.PutAsJsonAsync($"{TasksRoute}/404", new CreateOrUpdateTaskRequest("Missing", "This task does not exist", "done", null));
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Task with id 404 was not found.", payload.Message);
    }

    [Fact]
    public async Task PutTask_ReturnsBadRequest_WhenStatusIsInvalid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var createdTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Prepare release", "Prepare the release checklist", "todo", null));

        var response = await client.PutAsJsonAsync($"{TasksRoute}/{createdTask.Id}", new CreateOrUpdateTaskRequest("Prepare release", "Prepare the release checklist", "blocked", null));
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal(["Status must be one of: todo, in_progress, done."], payload.Errors!["status"]);
    }

    [Fact]
    public async Task DeleteTask_DeletesTask_WhenTaskExists()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var createdTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Clean up", "Delete temp task", "todo", null));

        var deleteResponse = await client.DeleteAsync($"{TasksRoute}/{createdTask.Id}");
        var deletePayload = await deleteResponse.Content.ReadFromJsonAsync<ApiSuccessResponse<object?>>();
        var getResponse = await client.GetAsync($"{TasksRoute}/{createdTask.Id}");

        Assert.Equal(HttpStatusCode.OK, deleteResponse.StatusCode);
        Assert.NotNull(deletePayload);
        Assert.Equal("Task deleted successfully.", deletePayload.Message);
        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }

    [Fact]
    public async Task DeleteTask_ReturnsNotFound_WhenTaskDoesNotExist()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.DeleteAsync($"{TasksRoute}/321");
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Task with id 321 was not found.", payload.Message);
    }

    [Fact]
    public async Task DeleteTask_ReturnsNotFound_WhenDeletingTheSameTaskTwice()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var createdTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Delete twice", "Verify second delete fails", "todo", null));

        var firstDelete = await client.DeleteAsync($"{TasksRoute}/{createdTask.Id}");
        var secondDelete = await client.DeleteAsync($"{TasksRoute}/{createdTask.Id}");
        var payload = await secondDelete.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.OK, firstDelete.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, secondDelete.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal($"Task with id {createdTask.Id} was not found.", payload.Message);
    }

    [Fact]
    public async Task GetTasks_ReturnsUnauthorized_WhenTokenIsMissing()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        var response = await client.GetAsync(TasksRoute);
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Authentication is required.", payload.Message);
    }

    [Fact]
    public async Task GetTasks_ReturnsOnlyAuthenticatedUsersTasks()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        await AuthorizeAsync(client, "armand@example.com");
        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Armand task", "Owned by Armand", "todo", null));

        await AuthorizeAsync(client, "second@example.com");
        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Second task", "Owned by another user", "todo", null));

        var response = await client.GetAsync(TasksRoute);
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<PagedTaskListResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Single(payload.Data.Items);
        Assert.Equal("Second task", payload.Data.Items[0].Title);

    }

    [Fact]
    public async Task GetTasks_ReturnsPagedResults_WhenPageAndPageSizeAreProvided()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Task one", "First", "todo", null));
        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Task two", "Second", "todo", null));
        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Task three", "Third", "todo", null));

        var response = await client.GetAsync($"{TasksRoute}?page=2&pageSize=2");
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<PagedTaskListResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal(2, payload.Data.Page);
        Assert.Equal(2, payload.Data.PageSize);
        Assert.Equal(3, payload.Data.TotalItems);
        Assert.Equal(2, payload.Data.TotalPages);
        Assert.Single(payload.Data.Items);
    }

    [Fact]
    public async Task GetTasks_ReturnsSearchFilteredResults_WhenSearchIsProvided()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Review release notes", "Alpha release", "todo", null));
        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Prepare demo", "Beta preview", "todo", null));

        var response = await client.GetAsync($"{TasksRoute}?search=release");
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<PagedTaskListResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Single(payload.Data.Items);
        Assert.Equal("Review release notes", payload.Data.Items[0].Title);
        Assert.Equal(1, payload.Data.StatusCounts.All);
    }

    [Fact]
    public async Task GetTasks_ReturnsSortedResults_WhenSortByTitleIsProvided()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Zulu", "Later title", "todo", null));
        await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Alpha", "Earlier title", "todo", null));

        var response = await client.GetAsync($"{TasksRoute}?sortBy=title");
        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<PagedTaskListResponse>>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal(["Alpha", "Zulu"], payload.Data.Items.Select(item => item.Title).ToArray());
    }

    [Fact]
    public async Task GetTasks_ReturnsBadRequest_WhenSortByIsInvalid()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();
        await AuthorizeAsync(client, "armand@example.com");

        var response = await client.GetAsync($"{TasksRoute}?sortBy=priority");
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal("Validation failed.", payload.Message);
        Assert.Equal(["Sort must be one of: createdAt, dueDate, title."], payload.Errors!["sortBy"]);
    }

    [Fact]
    public async Task GetTaskById_ReturnsNotFound_WhenTaskBelongsToAnotherUser()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        await AuthorizeAsync(client, "armand@example.com");
        var armandTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Private task", "Owned by Armand", "todo", null));

        await AuthorizeAsync(client, "second@example.com");

        var response = await client.GetAsync($"{TasksRoute}/{armandTask.Id}");
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal($"Task with id {armandTask.Id} was not found.", payload.Message);
    }

    [Fact]
    public async Task PutTask_ReturnsNotFound_WhenTaskBelongsToAnotherUser()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        await AuthorizeAsync(client, "armand@example.com");
        var armandTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Private task", "Owned by Armand", "todo", null));

        await AuthorizeAsync(client, "second@example.com");

        var response = await client.PutAsJsonAsync($"{TasksRoute}/{armandTask.Id}", new CreateOrUpdateTaskRequest("Attempted edit", "Should not work", "done", null));
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal($"Task with id {armandTask.Id} was not found.", payload.Message);
    }

    [Fact]
    public async Task DeleteTask_ReturnsNotFound_WhenTaskBelongsToAnotherUser()
    {
        using var factory = new TaskApiFactory();
        using var client = factory.CreateClient();

        await AuthorizeAsync(client, "armand@example.com");
        var armandTask = await CreateTaskAsync(client, new CreateOrUpdateTaskRequest("Private task", "Owned by Armand", "todo", null));

        await AuthorizeAsync(client, "second@example.com");

        var response = await client.DeleteAsync($"{TasksRoute}/{armandTask.Id}");
        var payload = await response.Content.ReadFromJsonAsync<ApiErrorResponse>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotNull(payload);
        Assert.Equal($"Task with id {armandTask.Id} was not found.", payload.Message);
    }

    private static async Task<TaskItemResponse> CreateTaskAsync(HttpClient client, CreateOrUpdateTaskRequest request)
    {
        var response = await client.PostAsJsonAsync(TasksRoute, request);
        response.EnsureSuccessStatusCode();

        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<TaskItemResponse>>();
        return payload!.Data;
    }

    private static async Task AuthorizeAsync(HttpClient client, string email)
    {
        var response = await client.PostAsJsonAsync("/api/v1/auth/register", new AuthRequest(email, "Password123!"));
        response.EnsureSuccessStatusCode();

        var payload = await response.Content.ReadFromJsonAsync<ApiSuccessResponse<AuthResponse>>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", payload!.Data.AccessToken);
    }

    private sealed record CreateOrUpdateTaskRequest(string Title, string? Description, string Status, DateTime? DueDate);

    private sealed record AuthRequest(string Email, string Password);

    private sealed record ApiSuccessResponse<T>(string Message, T Data);

    private sealed record ApiErrorResponse(string Message, Dictionary<string, string[]>? Errors = null);

    private sealed record PagedTaskListResponse(
        List<TaskItemResponse> Items,
        int Page,
        int PageSize,
        int TotalItems,
        int TotalPages,
        TaskStatusCountsResponse StatusCounts);

    private sealed record TaskItemResponse(
        int Id,
        string Title,
        string? Description,
        string Status,
        DateTime CreatedAt,
        DateTime UpdatedAt,
        DateTime? DueDate);

    private sealed record TaskStatusCountsResponse(
        int All,
        int Todo,
        int InProgress,
        int Done);

    private sealed record AuthResponse(string AccessToken, DateTime ExpiresAt, AuthUserResponse User);

    private sealed record AuthUserResponse(int Id, string Email);
}
