namespace TaskManager.Api.Common;

public sealed record ApiSuccessResponse<T>(string Message, T Data);
