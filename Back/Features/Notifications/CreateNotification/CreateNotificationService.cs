using Estud.Back.Domain.Notifications;

namespace Estud.Back.Features.Notifications.CreateNotification;

public class CreateNotificationService(EstudDbContext ctx) : IEstudService
{
    private class Validator : AbstractValidator<CreateNotificationIn>
    {
        public Validator()
        {
            RuleFor(x => x.Title).NotEmpty().WithError(InvalidNotificationTitle.I);
            RuleFor(x => x.Description).NotEmpty().WithError(InvalidNotificationDescription.I);
        }
    }
    private static readonly Validator V = new();

    public async Task<OneOf<CreateNotificationOut, EstudError>> Create(CreateNotificationIn data)
    {
        if (V.Run(data, out var error)) return error;

        var institutionId = ctx.RequestUser.InstitutionId;

        var notification = new Notification(institutionId, NotificationType.Custom, data.Title, data.Description);

        var usersIds = new List<int>();
        if (data.TargetUsers is UsersGroup.All or UsersGroup.Teachers)
        {
            usersIds.AddRange(await GetUsersIds(institutionId, UserType.Teacher));
        }
        if (data.TargetUsers is UsersGroup.All or UsersGroup.Students)
        {
            usersIds.AddRange(await GetUsersIds(institutionId, UserType.Student));
        }

        await using var transaction = await ctx.Database.BeginTransactionAsync();
        await ctx.AddNotificationAsync(notification, usersIds);
        await ctx.SaveChangesAsync();
        await transaction.CommitAsync();

        return new CreateNotificationOut { Id = notification.Id };
    }

    private async Task<List<int>> GetUsersIds(int institutionId, UserType userType)
    {
        FormattableString sql = $@"
            SELECT
                u.id
            FROM
                estud.users u
            INNER JOIN
                estud.roles r ON r.base_type = {userType}
            INNER JOIN
                estud.user_roles ur ON ur.user_id = u.id AND ur.role_id = r.id
            WHERE
                u.institution_id = {institutionId}
        ";

        return await ctx.Database.SqlQuery<int>(sql).ToListAsync();
    }
}
