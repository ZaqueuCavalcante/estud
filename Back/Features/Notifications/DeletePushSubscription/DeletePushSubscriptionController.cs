namespace Estud.Back.Features.Notifications.DeletePushSubscription;

[ApiController, Authorize(Policies.DeletePushSubscription)]
public class DeletePushSubscriptionController(DeletePushSubscriptionService service) : ControllerBase
{
    /// <summary>
    /// Desativar push no aparelho
    /// </summary>
    /// <remarks>
    /// Remove a inscrição do aparelho, que deixa de receber as notificações do usuário logado por push.
    /// </remarks>
    [HttpDelete("notifications/push-subscriptions")]
    [SwaggerResponseExample(200, typeof(ResponseExamples))]
    public async Task<IActionResult> Delete([FromBody] DeletePushSubscriptionIn data)
    {
        var result = await service.Delete(data);
        return result.Match<IActionResult>(Ok, BadRequest);
    }
}

internal class RequestExamples : ExamplesProvider<DeletePushSubscriptionIn>;
internal class ResponseExamples : ExamplesProvider<SuccessOut>;
