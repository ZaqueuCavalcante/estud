using System.Collections.Concurrent;

namespace Estud.Back.Features.Notifications.SendPushNotification;

[CommandDescription("Enviar push de uma notificação para um lote de aparelhos")]
public record SendPushNotificationBatchCommand(int NotificationId, List<int> SubscriptionsIds, int RetryAttempt = 0) : ICommand;

public class SendPushNotificationBatchCommandHandler(
    EstudDbContext ctx,
    PushSender sender,
    FrontendSettings frontend) : ICommandHandler<SendPushNotificationBatchCommand>
{
    private const int MaxRetries = 4;
    private const int Parallelism = 20;
    private const int RetryDelaySeconds = 30;

    public async Task<OneOf<EstudSuccess, EstudError>> Handle(int commandId, SendPushNotificationBatchCommand command)
    {
        var notification = await ctx.Notifications.AsNoTracking().FirstAsync(x => x.Id == command.NotificationId);

        // O aparelho pode ter trocado de dono, ou a notificação ter sido lida, desde que o lote foi criado.
        var subscriptions = await ctx.PushSubscriptions.AsNoTracking()
            .Where(x => command.SubscriptionsIds.Contains(x.Id))
            .Where(x => x.User!.Notifications.Any(n => n.NotificationId == notification.Id && n.ViewedAt == null))
            .ToListAsync();

        var payload = PushPayload.From(notification, frontend);
        var results = new ConcurrentBag<(int Id, PushResult Result)>();

        await Parallel.ForEachAsync(
            subscriptions,
            new ParallelOptions { MaxDegreeOfParallelism = Parallelism },
            async (subscription, ct) => results.Add((subscription.Id, await sender.Send(subscription, payload, ct)))
        );

        List<int> IdsWith(PushResult result) => [.. results.Where(x => x.Result == result).Select(x => x.Id)];

        var gone = IdsWith(PushResult.Gone);
        await ctx.PushSubscriptions.Where(x => gone.Contains(x.Id)).ExecuteDeleteAsync();

        // Repetir o comando inteiro duplicaria o push em quem já recebeu.
        var unavailable = IdsWith(PushResult.Unavailable);
        if (unavailable.Count > 0 && command.RetryAttempt < MaxRetries)
        {
            var attempt = command.RetryAttempt + 1;
            ctx.AddCommand(
                notification.InstitutionId,
                command with { SubscriptionsIds = unavailable, RetryAttempt = attempt },
                parentId: commandId,
                delaySeconds: CommandBackoffStrategies.GetDelaySeconds(BackoffStrategy.Exponential, RetryDelaySeconds, attempt)
            );
        }

        foreach (var group in results.GroupBy(x => x.Result))
        {
            ctx.CommandLogs.Add($"{group.Key}: {group.Count()}");
        }

        return EstudSuccess.I;
    }
}
