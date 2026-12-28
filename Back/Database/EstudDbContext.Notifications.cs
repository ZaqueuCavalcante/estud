using Estud.Back.Domain.Notifications;
using Estud.Back.Database.Notifications;
using Estud.Back.Features.Notifications.SendPushNotification;

namespace Estud.Back.Database;

public partial class EstudDbContext
{
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<PushSubscription> PushSubscriptions { get; set; }
    public DbSet<UserNotification> UserNotifications { get; set; }

    private static void ConfigureNotifications(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfiguration(new NotificationDbConfig());
        modelBuilder.ApplyConfiguration(new PushSubscriptionDbConfig());
        modelBuilder.ApplyConfiguration(new UserNotificationDbConfig());
    }

    /// <summary>
    /// Salva a notificação e enfileira o push dela. O comando precisa do id gerado pelo banco,
    /// então deve ser chamado dentro de uma transação e seguido de um SaveChanges.
    /// </summary>
    public async Task AddNotificationAsync(Notification notification, IEnumerable<int> userIds, int? parentId = null)
    {
        Add(notification);
        AddRange(userIds.Distinct().Select(userId => new UserNotification(userId, notification)));
        await SaveChangesAsync();

        AddCommand(notification.InstitutionId, new SendPushNotificationCommand(notification.Id), parentId: parentId);
    }
}
