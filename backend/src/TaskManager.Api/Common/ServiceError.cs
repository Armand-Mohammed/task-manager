namespace TaskManager.Api.Common;

public sealed record ServiceError(ServiceErrorType Type, string Message, IDictionary<string, string[]>? Errors = null);
