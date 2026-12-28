using Estud.Back.Domain.Notifications;

namespace Estud.Back.Database.Notifications;

public class PushSubscriptionDbConfig : IEntityTypeConfiguration<PushSubscription>
{
    public void Configure(EntityTypeBuilder<PushSubscription> entity)
    {
        entity.ToTable("push_subscriptions", DbSchemas.Estud);

        entity.HasKey(e => e.Id);

        entity.HasIndex(e => e.Endpoint)
            .IsUnique();

        entity.HasOne(e => e.User)
            .WithMany(u => u.PushSubscriptions)
            .HasPrincipalKey(u => u.Id)
            .HasForeignKey(e => e.UserId);
    }
}
