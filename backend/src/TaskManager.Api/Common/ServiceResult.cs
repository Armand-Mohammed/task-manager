namespace TaskManager.Api.Common;

public class ServiceResult
{
    protected ServiceResult(bool isSuccess, ServiceError? error)
    {
        IsSuccess = isSuccess;
        Error = error;
    }

    public bool IsSuccess { get; }

    public ServiceError? Error { get; }

    public static ServiceResult Success() => new(true, null);

    public static ServiceResult Failure(ServiceError error) => new(false, error);
}

public sealed class ServiceResult<T> : ServiceResult
{
    private ServiceResult(T? data, bool isSuccess, ServiceError? error)
        : base(isSuccess, error)
    {
        Data = data;
    }

    public T? Data { get; }

    public static ServiceResult<T> Success(T data) => new(data, true, null);

    public static new ServiceResult<T> Failure(ServiceError error) => new(default, false, error);
}
