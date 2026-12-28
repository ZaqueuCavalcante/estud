namespace Estud.Back.Features.Notifications.CreatePushSubscription;

[ApiController, Authorize(Policies.CreatePushSubscription)]
public class CreatePushSubscriptionController(CreatePushSubscriptionService service) : ControllerBase
{
    /// <summary>
    /// Ativar push no aparelho
    /// </summary>
    /// <remarks>
    /// Inscreve o aparelho para receber as notificações do usuário logado por push.
    /// Se o aparelho já estiver inscrito, ele passa a pertencer ao usuário logado.
    /// </remarks>
    [HttpPost("notifications/push-subscriptions")]
    [SwaggerResponseExample(200, typeof(ResponseExamples))]
    [SwaggerResponseExample(400, typeof(ErrorsExamples))]
    public async Task<IActionResult> Create([FromBody] CreatePushSubscriptionIn data)
    {
        var result = await service.Create(data);
        return result.Match<IActionResult>(Ok, BadRequest);
    }
}

internal class RequestExamples : ExamplesProvider<CreatePushSubscriptionIn>;
internal class ResponseExamples : ExamplesProvider<SuccessOut>;
internal class ErrorsExamples : ErrorExamplesProvider<InvalidPushSubscription>;
