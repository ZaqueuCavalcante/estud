using Estud.Back.Features.Notifications.SendPushNotification;

namespace Estud.Tests.Integration;

public partial class IntegrationTests
{
    #region Happy path

    [Test]
    public async Task Notifications_SendPushNotification_Should_push_institution_notification_to_all_devices_of_the_users()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();
        var student = await director.CreateStudent(DataGen.UserName, DataGen.Email).Success();

        var phone = new PushDevice();
        var tablet = new PushDevice();
        var teacherClient = await _back.LoginAs(teacher.Email);
        await teacherClient.CreatePushSubscription(phone);
        await teacherClient.CreatePushSubscription(tablet);

        var studentPhone = new PushDevice();
        var studentClient = await _back.LoginAs(student.Email);
        await studentClient.CreatePushSubscription(studentPhone);

        // Act
        var notification = await director.CreateNotification("Reunião pedagógica", "Sexta às 14h.", UsersGroup.Teachers).Success();
        await _back.AwaitCommandsProcessing();

        // Assert
        foreach (var device in new[] { phone, tablet })
        {
            var push = (await device.GetPushes()).Should().ContainSingle().Subject;
            push.Value<int>("web_push").Should().Be(8030);
            push["notification"]!.Value<string>("title").Should().Be("Reunião pedagógica");
            push["notification"]!.Value<string>("body").Should().Be("Sexta às 14h.");
            push["notification"]!.Value<string>("tag").Should().Be($"notification-{notification.Id}");
            push["notification"]!.Value<string>("navigate").Should().Be($"{FrontUrl}/home?push={notification.Id}");
        }

        var message = (await phone.GetMessages()).Single();
        message.Urgency.Should().Be("high");
        message.TimeToLive.Should().Be("86400");
        message.ContentEncoding.Should().Be("aes128gcm");
        message.Authorization.Should().NotBeEmpty();

        (await studentPhone.GetMessages()).Should().BeEmpty();
    }

    [Test]
    public async Task Notifications_SendPushNotification_Should_push_new_and_updated_class_activities_with_link_to_the_activity()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();
        var student = await director.CreateStudent(DataGen.UserName, DataGen.Email).Success();

        var discipline = await director.CreateDiscipline().Success();
        await director.AssignDisciplinesToTeacher(teacher.Id, [discipline.Id]);

        var period = await director.ShortcutGetFirstAcademicPeriod();
        var @class = await director.CreateClass(discipline.Id, period.Id).Success();
        await director.UpdateClassTeachers(@class.Id, [teacher.Id]);
        await director.ReleaseClassForEnrollment(@class.Id);
        await director.AssignStudentToClass(student.Id, @class.Id);

        var device = new PushDevice();
        var studentClient = await _back.LoginAs(student.Email);
        await studentClient.CreatePushSubscription(device);

        var teacherClient = await _back.LoginAs(teacher.Email);

        // Act
        var activity = await teacherClient.CreateClassActivity(@class.Id, title: "Lista 1").Success();
        await _back.AwaitDomainEventsProcessing();
        await _back.AwaitCommandsProcessing();

        await teacherClient.UpdateClassActivity(@class.Id, activity.Id, title: "Lista 2", notifyStudents: true).Success();
        await _back.AwaitDomainEventsProcessing();
        await _back.AwaitCommandsProcessing();

        // Assert
        var pushes = (await device.GetPushes()).ConvertAll(x => x["notification"]!);
        pushes.Select(x => x.Value<string>("title")).Should().Equal("Nova atividade", "Atividade alterada");
        pushes.Should().AllSatisfy(x =>
            x.Value<string>("navigate").Should().StartWith($"{FrontUrl}/classes/{@class.Id}/activities/{activity.Id}?push="));
    }

    [Test]
    public async Task Notifications_SendPushNotification_Should_truncate_long_texts_to_fit_the_push_services_limit()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();
        var device = new PushDevice();
        var client = await _back.LoginAs(teacher.Email);
        await client.CreatePushSubscription(device);

        // Act
        await director.CreateNotification(new string('ç', 5000), $"a{string.Concat(Enumerable.Repeat("🎓", 5000))}", UsersGroup.Teachers);
        await _back.AwaitCommandsProcessing();

        // Assert
        var push = (await device.GetPushes()).Should().ContainSingle().Subject["notification"]!;
        push.Value<string>("title").Should().Be($"{new string('ç', 99)}…");
        push.Value<string>("body").Should().Be($"a{string.Concat(Enumerable.Repeat("🎓", 149))}…");
    }

    [TestCase(404)]
    [TestCase(410)]
    public async Task Notifications_SendPushNotification_Should_remove_device_that_unsubscribed(int status)
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();

        var active = new PushDevice();
        var uninstalled = new PushDevice();
        await uninstalled.WillRespond(status);

        var client = await _back.LoginAs(teacher.Email);
        await client.CreatePushSubscription(active);
        await client.CreatePushSubscription(uninstalled);

        // Act
        await director.CreateNotification(targetUsers: UsersGroup.Teachers);
        await _back.AwaitCommandsProcessing();

        // Assert
        (await active.GetMessages()).Should().ContainSingle();

        await using var ctx = _back.GetDbContext();
        var endpoints = await ctx.PushSubscriptions.Where(x => x.UserId == client.User.Id).Select(x => x.Endpoint).ToListAsync();
        endpoints.Should().Equal(active.Endpoint);
    }

    [TestCase(429)]
    [TestCase(503)]
    public async Task Notifications_SendPushNotification_Should_retry_only_the_devices_that_failed(int status)
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();

        var healthy = new PushDevice();
        var unstable = new PushDevice();
        await unstable.WillRespond(status);

        var client = await _back.LoginAs(teacher.Email);
        await client.CreatePushSubscription(healthy);
        await client.CreatePushSubscription(unstable);

        // Act
        await director.CreateNotification(targetUsers: UsersGroup.Teachers);
        await _back.AwaitCommandsProcessing();

        // Assert
        (await healthy.GetMessages()).Should().ContainSingle();
        (await unstable.GetMessages()).Should().BeEmpty();

        await using var ctx = _back.GetDbContext();
        var retries = await ctx.Commands
            .Where(x => x.InstitutionId == director.User.InstitutionId && x.Type == nameof(SendPushNotificationBatchCommand) && x.NotBefore != null)
            .ToListAsync();
        var retry = retries.Should().ContainSingle().Subject;
        retry.NotBefore.Should().BeCloseTo(retry.CreatedAt.AddSeconds(30), TimeSpan.FromSeconds(1));

        retry.NotBefore = null;
        await ctx.SaveChangesAsync();
        await _back.AwaitCommandsProcessing();

        (await healthy.GetMessages()).Should().ContainSingle();
        (await unstable.GetMessages()).Should().ContainSingle();
    }

    [Test]
    public async Task Notifications_SendPushNotification_Should_keep_device_and_not_retry_when_message_is_rejected()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var teacher = await director.CreateTeacher(DataGen.UserName, DataGen.Email).Success();

        var device = new PushDevice();
        await device.WillRespond(400);
        var client = await _back.LoginAs(teacher.Email);
        await client.CreatePushSubscription(device);

        // Act
        await director.CreateNotification(targetUsers: UsersGroup.Teachers);
        await _back.AwaitCommandsProcessing();

        // Assert
        await using var ctx = _back.GetDbContext();
        (await ctx.PushSubscriptions.AnyAsync(x => x.Endpoint == device.Endpoint)).Should().BeTrue();

        var batches = await ctx.Commands
            .Where(x => x.InstitutionId == director.User.InstitutionId && x.Type == nameof(SendPushNotificationBatchCommand))
            .ToListAsync();
        batches.Should().ContainSingle().Which.Logs.Should().Equal("Rejected: 1");
    }

    #endregion
}
