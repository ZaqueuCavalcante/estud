using System.Net;
using Lib.Net.Http.WebPush;
using Lib.Net.Http.WebPush.Authentication;
using DeviceSubscription = Estud.Back.Domain.Notifications.PushSubscription;

namespace Estud.Back.Features.Notifications.SendPushNotification;

public enum PushResult
{
    Sent = 0,

    /// <summary>
    /// O aparelho cancelou a inscrição ou desinstalou o app.
    /// </summary>
    Gone = 1,

    /// <summary>
    /// Falha temporária do serviço de push, vale tentar de novo.
    /// </summary>
    Unavailable = 2,

    /// <summary>
    /// O serviço de push recusou a mensagem, tentar de novo não resolve.
    /// </summary>
    Rejected = 3,
}

public class PushSender(PushSettings settings, IHttpClientFactory factory, ILogger<PushSender> logger) : IEstudService
{
    private const int TimeToLiveInSeconds = 24 * 60 * 60;
    private static readonly TimeSpan _timeout = TimeSpan.FromSeconds(10);

    public async Task<PushResult> Send(DeviceSubscription device, string payload, CancellationToken ct)
    {
        var http = factory.CreateClient();
        http.Timeout = _timeout;

        var client = new PushServiceClient(http) { AutoRetryAfter = false };
        using var vapid = new VapidAuthentication(settings.PublicKey, settings.PrivateKey) { Subject = settings.Subject };

        var subscription = new PushSubscription { Endpoint = device.Endpoint };
        subscription.SetKey(PushEncryptionKeyName.P256DH, device.P256dh);
        subscription.SetKey(PushEncryptionKeyName.Auth, device.Auth);

        var message = new PushMessage(payload)
        {
            TimeToLive = TimeToLiveInSeconds,
            Urgency = PushMessageUrgency.High,
        };

        try
        {
            await client.RequestPushMessageDeliveryAsync(subscription, message, vapid, ct);
            return PushResult.Sent;
        }
        catch (PushServiceClientException ex)
        {
            if (ex.StatusCode is HttpStatusCode.NotFound or HttpStatusCode.Gone) return PushResult.Gone;
            if (ex.StatusCode is HttpStatusCode.TooManyRequests or >= HttpStatusCode.InternalServerError) return PushResult.Unavailable;

            logger.LogError(ex, "Push rejected with {StatusCode} for subscription {SubscriptionId}: {Body}", (int)ex.StatusCode, device.Id, ex.Body);
            return PushResult.Rejected;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException)
        {
            return PushResult.Unavailable;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Push failed for subscription {SubscriptionId}", device.Id);
            return PushResult.Rejected;
        }
    }
}
