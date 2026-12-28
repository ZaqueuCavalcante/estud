using Estud.Back.Domain.Notifications;

namespace Estud.Back.Features.Notifications.SendPushNotification;

public static class PushPayload
{
    // Os serviços de push recusam mensagens acima de 4 KB.
    private const int MaxTitleLength = 100;
    private const int MaxBodyLength = 300;

    /// <summary>
    /// Formato do Declarative Web Push: o iOS 18.4+ mostra direto e os demais leem pelo service worker.
    /// </summary>
    public static string From(Notification notification, FrontendSettings frontend)
    {
        return new
        {
            web_push = 8030,
            notification = new
            {
                lang = "pt-BR",
                tag = $"notification-{notification.Id}",
                title = Truncate(notification.Title, MaxTitleLength),
                body = Truncate(notification.Description, MaxBodyLength),
                navigate = frontend.BuildUrl($"{GetPath(notification)}?push={notification.Id}"),
            },
        }.Serialize();
    }

    private static string GetPath(Notification notification)
    {
        if (notification.Metadata is null) return "/home";
        if (!notification.Metadata.RootElement.TryGetProperty("links", out var links)) return "/home";

        return links.EnumerateArray().Select(x => x.GetProperty("to").GetString()).FirstOrDefault() ?? "/home";
    }

    private static string Truncate(string text, int maxLength)
    {
        if (text.Length <= maxLength) return text;

        var end = maxLength - 1;
        if (char.IsHighSurrogate(text[end - 1])) end--;

        return $"{text[..end]}…";
    }
}
