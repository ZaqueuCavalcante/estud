namespace Estud.Back.Features.Notifications.CreatePushSubscription;

public class CreatePushSubscriptionIn : IApiDto<CreatePushSubscriptionIn>
{
    /// <summary>
    /// Endereço do aparelho no serviço de push do navegador.
    /// </summary>
    public string Endpoint { get; set; }

    /// <summary>
    /// Chave pública do aparelho, em base64url.
    /// </summary>
    public string P256dh { get; set; }

    /// <summary>
    /// Segredo de autenticação do aparelho, em base64url.
    /// </summary>
    public string Auth { get; set; }

    public static IEnumerable<(string, CreatePushSubscriptionIn)> GetExamples() =>
    [
        ("Exemplo", new()
        {
            Endpoint = "https://fcm.googleapis.com/fcm/send/dGVzdGU6QVBBOTFi",
            P256dh = "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
            Auth = "BTBZMqHH6r4Tts7J_aSIgg",
        }),
    ];
}
