using System.Buffers.Text;

namespace Estud.Back.Features.Notifications.CreatePushSubscription;

public class CreatePushSubscriptionService(EstudDbContext ctx, PushSettings settings) : IEstudService
{
    private class Validator : AbstractValidator<CreatePushSubscriptionIn>
    {
        public Validator()
        {
            RuleFor(x => x.Endpoint).NotEmpty().WithError(InvalidPushSubscription.I);
            RuleFor(x => x.Endpoint).MaximumLength(2000).WithError(InvalidPushSubscription.I);
            RuleFor(x => x.P256dh).Must(x => HasBytes(x, 65)).WithError(InvalidPushSubscription.I);
            RuleFor(x => x.Auth).Must(x => HasBytes(x, 16)).WithError(InvalidPushSubscription.I);
        }

        private static bool HasBytes(string? value, int length)
        {
            return value.HasValue() && Base64Url.IsValid(value, out var decodedLength) && decodedLength == length;
        }
    }
    private static readonly Validator V = new();

    public async Task<OneOf<EstudSuccess, EstudError>> Create(CreatePushSubscriptionIn data)
    {
        if (V.Run(data, out var error)) return error;
        if (!settings.IsAllowedEndpoint(data.Endpoint)) return InvalidPushSubscription.I;

        await ctx.Database.ExecuteSqlAsync($@"
            INSERT INTO estud.push_subscriptions (user_id, endpoint, p256dh, auth, created_at)
            VALUES ({ctx.RequestUser.Id}, {data.Endpoint}, {data.P256dh}, {data.Auth}, {DateTime.UtcNow})
            ON CONFLICT (endpoint) DO UPDATE
            SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth
        ");

        return EstudSuccess.I;
    }
}
