namespace Estud.Back.Features.Notifications.DeletePushSubscription;

public class DeletePushSubscriptionService(EstudDbContext ctx) : IEstudService
{
    public async Task<OneOf<EstudSuccess, EstudError>> Delete(DeletePushSubscriptionIn data)
    {
        await ctx.PushSubscriptions
            .Where(x => x.UserId == ctx.RequestUser.Id && x.Endpoint == data.Endpoint)
            .ExecuteDeleteAsync();

        return EstudSuccess.I;
    }
}
