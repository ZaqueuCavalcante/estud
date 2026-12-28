namespace Estud.Back.Features.Notifications.SendPushNotification;

[CommandDescription("Enviar push de uma notificação")]
public record SendPushNotificationCommand(int NotificationId) : ICommand;

public class SendPushNotificationCommandHandler(EstudDbContext ctx, PushSettings settings) : ICommandHandler<SendPushNotificationCommand>
{
    private const int BatchSize = 100;

    public async Task<OneOf<EstudSuccess, EstudError>> Handle(int commandId, SendPushNotificationCommand command)
    {
        if (!settings.Enabled) return EstudSuccess.I;

        var notification = await ctx.Notifications.AsNoTracking()
            .Where(x => x.Id == command.NotificationId)
            .Select(x => new { x.Id, x.InstitutionId })
            .FirstAsync();

        var subscriptionsIds = await ctx.PushSubscriptions
            .Where(x => x.User!.Notifications.Any(n => n.NotificationId == notification.Id))
            .OrderBy(x => x.Id)
            .Select(x => x.Id)
            .ToListAsync();

        foreach (var batch in subscriptionsIds.Chunk(BatchSize))
        {
            ctx.AddCommand(
                notification.InstitutionId,
                new SendPushNotificationBatchCommand(notification.Id, [.. batch]),
                parentId: commandId
            );
        }

        return EstudSuccess.I;
    }
}
