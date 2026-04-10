namespace TaskManager.Api.Common;

public sealed record ApiErrorResponse(string Message, IDictionary<string, string[]>? Errors = null);
