using Estud.Back.Domain.Identity;

namespace Estud.Back.Domain.Notifications;

/// <summary>
/// Aparelho em que o usuário ativou as notificações push.
/// </summary>
public class PushSubscription
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Endpoint { get; set; }
    public string P256dh { get; set; }
    public string Auth { get; set; }
    public DateTime CreatedAt { get; set; }

    public EstudUser? User { get; set; }
}
