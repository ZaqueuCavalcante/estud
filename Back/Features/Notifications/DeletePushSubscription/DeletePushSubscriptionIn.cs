namespace Estud.Back.Features.Notifications.DeletePushSubscription;

public class DeletePushSubscriptionIn : IApiDto<DeletePushSubscriptionIn>
{
    /// <summary>
    /// Endereço do aparelho no serviço de push do navegador.
    /// </summary>
    public string Endpoint { get; set; }

    public static IEnumerable<(string, DeletePushSubscriptionIn)> GetExamples() =>
    [
        ("Exemplo", new() { Endpoint = "https://fcm.googleapis.com/fcm/send/dGVzdGU6QVBBOTFi" }),
    ];
}
