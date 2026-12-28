using System.Net.Http.Json;
using Estud.Back.Features.Notifications.GetNotifications;
using Estud.Back.Features.Notifications.CreateNotification;
using Estud.Back.Features.Notifications.CreatePushSubscription;
using Estud.Back.Features.Notifications.DeletePushSubscription;
using Estud.Back.Features.Notifications.MarkNotificationsAsViewed;
using Estud.Back.Features.Notifications.GetInstitutionNotification;
using Estud.Back.Features.Notifications.GetInstitutionNotifications;
using Estud.Back.Features.Notifications.GetUnreadNotificationsCount;

namespace Estud.Tests.Integration.Clients;

public partial class TestsHttpClient
{
    public async Task<OneOf<CreateNotificationOut, ErrorOut>> CreateNotification(
        string title = "Aviso importante",
        string description = "Descrição do aviso importante.",
        UsersGroup targetUsers = UsersGroup.All
    ) {
        var data = new CreateNotificationIn(title, description, targetUsers);
        var response = await http.PostAsJsonAsync("notifications", data);
        return await response.Resolve<CreateNotificationOut>();
    }

    public async Task<OneOf<GetUnreadNotificationsCountOut, ErrorOut>> GetUnreadNotificationsCount()
    {
        var response = await http.GetAsync("notifications/unread-count");
        return await response.Resolve<GetUnreadNotificationsCountOut>();
    }

    public async Task<OneOf<GetNotificationsOut, ErrorOut>> GetNotifications(
        int page = 1,
        int pageSize = 20,
        bool unreadOnly = false
    ) {
        var data = new GetNotificationsIn
        {
            Page = page,
            PageSize = pageSize,
            UnreadOnly = unreadOnly,
        };

        var response = await http.GetAsync("notifications".AddQueryString(data));
        return await response.Resolve<GetNotificationsOut>();
    }

    public async Task<OneOf<GetInstitutionNotificationsOut, ErrorOut>> GetInstitutionNotifications(
        int page = 1,
        int pageSize = 20
    ) {
        var data = new GetInstitutionNotificationsIn
        {
            Page = page,
            PageSize = pageSize,
        };

        var response = await http.GetAsync("notifications/institution".AddQueryString(data));
        return await response.Resolve<GetInstitutionNotificationsOut>();
    }

    public async Task<OneOf<GetInstitutionNotificationOut, ErrorOut>> GetInstitutionNotification(int notificationId)
    {
        var response = await http.GetAsync($"notifications/institution/{notificationId}");
        return await response.Resolve<GetInstitutionNotificationOut>();
    }

    public async Task<OneOf<SuccessOut, ErrorOut>> MarkNotificationsAsViewed(
        bool markAll = false,
        int? notificationId = null
    ) {
        var data = new MarkNotificationsAsViewedIn { MarkAll = markAll, NotificationId = notificationId };
        var response = await http.PutAsJsonAsync("notifications/mark-as-viewed", data);
        return await response.Resolve<SuccessOut>();
    }

    public async Task<OneOf<SuccessOut, ErrorOut>> CreatePushSubscription(string endpoint, string p256dh, string auth)
    {
        var data = new CreatePushSubscriptionIn { Endpoint = endpoint, P256dh = p256dh, Auth = auth };
        var response = await http.PostAsJsonAsync("notifications/push-subscriptions", data);
        return await response.Resolve<SuccessOut>();
    }

    public async Task<OneOf<SuccessOut, ErrorOut>> CreatePushSubscription(PushDevice device)
    {
        return await CreatePushSubscription(device.Endpoint, device.P256dh, device.Auth);
    }

    public async Task<OneOf<SuccessOut, ErrorOut>> DeletePushSubscription(string endpoint)
    {
        var request = new HttpRequestMessage(HttpMethod.Delete, "notifications/push-subscriptions")
        {
            Content = JsonContent.Create(new DeletePushSubscriptionIn { Endpoint = endpoint }),
        };
        var response = await http.SendAsync(request);
        return await response.Resolve<SuccessOut>();
    }
}
