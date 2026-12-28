namespace Estud.Tests.Integration;

public partial class IntegrationTests
{
    #region Authentication

    [Test]
    public async Task Notifications_DeletePushSubscription_Should_not_delete_push_subscription_when_not_authenticated()
    {
        // Arrange
        var client = _back.GetTestsClient();

        // Act
        var result = await client.DeletePushSubscription(new PushDevice().Endpoint);

        // Assert
        result.ShouldBeError(HttpStatusCode.Unauthorized);
    }

    #endregion

    #region Happy path

    [Test]
    public async Task Notifications_DeletePushSubscription_Should_stop_sending_pushes_to_the_device()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();

        var phone = new PushDevice();
        var tablet = new PushDevice();
        var client = await _back.LoginAs(teacher.Email);
        await client.CreatePushSubscription(phone);
        await client.CreatePushSubscription(tablet);

        // Act
        var result = await client.DeletePushSubscription(phone.Endpoint);

        // Assert
        result.ShouldBeSuccess();

        await director.CreateNotification(targetUsers: UsersGroup.Teachers);
        await _back.AwaitCommandsProcessing();

        (await phone.GetMessages()).Should().BeEmpty();
        (await tablet.GetMessages()).Should().ContainSingle();
    }

    [Test]
    public async Task Notifications_DeletePushSubscription_Should_not_delete_push_subscription_of_another_user()
    {
        // Arrange
        var device = new PushDevice();
        var owner = await _back.LoggedAsTeacher();
        await owner.CreatePushSubscription(device);

        var client = await _back.LoggedAsTeacher();

        // Act
        var result = await client.DeletePushSubscription(device.Endpoint);

        // Assert
        result.ShouldBeSuccess();

        await using var ctx = _back.GetDbContext();
        (await ctx.PushSubscriptions.AnyAsync(x => x.Endpoint == device.Endpoint)).Should().BeTrue();
    }

    #endregion
}
