namespace Estud.Tests.Integration;

public partial class IntegrationTests
{
    #region Authentication

    [Test]
    public async Task Notifications_CreatePushSubscription_Should_not_create_push_subscription_when_not_authenticated()
    {
        // Arrange
        var client = _back.GetTestsClient();

        // Act
        var result = await client.CreatePushSubscription(new PushDevice());

        // Assert
        result.ShouldBeError(HttpStatusCode.Unauthorized);
    }

    #endregion

    #region Validation errors

    [TestCase("")]
    [TestCase("not-a-url")]
    [TestCase("http://fcm.googleapis.com/fcm/send/abc")]
    [TestCase("https://fcm.googleapis.com:8443/fcm/send/abc")]
    [TestCase("https://user@fcm.googleapis.com/fcm/send/abc")]
    [TestCase("https://back.railway.internal/fcm/send/abc")]
    [TestCase("https://169.254.169.254/latest/meta-data")]
    [TestCase("https://evilpush.apple.com/abc")]
    [TestCase("https://fcm.googleapis.com.evil.com/abc")]
    public async Task Notifications_CreatePushSubscription_Should_not_create_push_subscription_with_invalid_endpoint(string endpoint)
    {
        // Arrange
        var client = await _back.LoggedAsTeacher();
        var device = new PushDevice();

        // Act
        var result = await client.CreatePushSubscription(endpoint, device.P256dh, device.Auth);

        // Assert
        result.ShouldBeError(InvalidPushSubscription.I);
    }

    [TestCase("", "BTBZMqHH6r4Tts7J_aSIgg")]
    [TestCase("AAAA", "BTBZMqHH6r4Tts7J_aSIgg")]
    [TestCase("BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", "")]
    [TestCase("BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", "não é base64")]
    public async Task Notifications_CreatePushSubscription_Should_not_create_push_subscription_with_invalid_keys(string p256dh, string auth)
    {
        // Arrange
        var client = await _back.LoggedAsTeacher();

        // Act
        var result = await client.CreatePushSubscription(new PushDevice().Endpoint, p256dh, auth);

        // Assert
        result.ShouldBeError(InvalidPushSubscription.I);
    }

    #endregion

    #region Happy path

    [TestCase("https://fcm.googleapis.com/fcm/send/")]
    [TestCase("https://web.push.apple.com/")]
    [TestCase("https://updates.push.services.mozilla.com/wpush/v2/")]
    [TestCase("https://db5p.notify.windows.com/w/?token=")]
    public async Task Notifications_CreatePushSubscription_Should_create_push_subscription_for_known_push_services(string url)
    {
        // Arrange
        var client = await _back.LoggedAsTeacher();
        var device = new PushDevice();
        var endpoint = $"{url}{Guid.NewGuid()}";

        // Act
        var result = await client.CreatePushSubscription(endpoint, device.P256dh, device.Auth);

        // Assert
        result.ShouldBeSuccess();

        await using var ctx = _back.GetDbContext();
        var subscription = await ctx.PushSubscriptions.SingleAsync(x => x.Endpoint == endpoint);
        subscription.UserId.Should().Be(client.User.Id);
    }

    [Test]
    public async Task Notifications_CreatePushSubscription_Should_not_duplicate_the_same_device()
    {
        // Arrange
        var client = await _back.LoggedAsTeacher();
        var device = new PushDevice();
        await client.CreatePushSubscription(device);

        // Act
        var result = await client.CreatePushSubscription(device);

        // Assert
        result.ShouldBeSuccess();

        await using var ctx = _back.GetDbContext();
        (await ctx.PushSubscriptions.CountAsync(x => x.Endpoint == device.Endpoint)).Should().Be(1);
    }

    [Test]
    public async Task Notifications_CreatePushSubscription_Should_move_the_device_to_the_last_user_logged_in_it()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();
        var student = await director.CreateStudent(DataGen.UserName, DataGen.Email).Success();

        var device = new PushDevice();
        var teacherClient = await _back.LoginAs(teacher.Email);
        await teacherClient.CreatePushSubscription(device);

        // Act
        var studentClient = await _back.LoginAs(student.Email);
        await studentClient.CreatePushSubscription(device);

        // Assert
        await director.CreateNotification(title: "Para professores", targetUsers: UsersGroup.Teachers);
        await director.CreateNotification(title: "Para alunos", targetUsers: UsersGroup.Students);
        await _back.AwaitCommandsProcessing();

        var pushes = await device.GetPushes();
        pushes.Should().ContainSingle().Which["notification"]!.Value<string>("title").Should().Be("Para alunos");
    }

    #endregion
}
