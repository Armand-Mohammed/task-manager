namespace TaskManager.Api.Common;

public static class ValidationKeyFormatter
{
    public static string ToCamelCase(string key)
    {
        if (string.IsNullOrWhiteSpace(key))
        {
            return key;
        }

        var propertyName = key.Split('.').Last();
        if (propertyName.Length == 1)
        {
            return propertyName.ToLowerInvariant();
        }

        return char.ToLowerInvariant(propertyName[0]) + propertyName[1..];
    }
}
