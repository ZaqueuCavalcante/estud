using Microsoft.AspNetCore.Mvc;
using System.Collections.Concurrent;

namespace Estud.Fakes.Push;

/// <summary>
/// Simula os serviços de push do Google e da Apple.
/// Cada aparelho responde 201 por padrão, ou com os status programados em push/{device}/responses, na ordem.
/// </summary>
[ApiController]
public class PushServiceController : ControllerBase
{
    private static readonly ConcurrentDictionary<string, ConcurrentQueue<int>> _responses = new();
    private static readonly ConcurrentDictionary<string, ConcurrentQueue<PushFakeMessage>> _messages = new();

    [HttpPost("push/{device}")]
    public async Task<IActionResult> Receive(string device)
    {
        if (_responses.TryGetValue(device, out var responses) && responses.TryDequeue(out var status)) return StatusCode(status);

        using var body = new MemoryStream();
        await Request.Body.CopyToAsync(body);

        _messages.GetOrAdd(device, _ => new()).Enqueue(new PushFakeMessage
        {
            Body = body.ToArray(),
            Urgency = Request.Headers["Urgency"].ToString(),
            TimeToLive = Request.Headers["TTL"].ToString(),
            Authorization = Request.Headers.Authorization.ToString(),
            ContentEncoding = Request.Headers.ContentEncoding.ToString(),
        });

        return StatusCode(201);
    }

    [HttpGet("push/{device}")]
    public IActionResult GetMessages(string device)
    {
        return Ok(_messages.TryGetValue(device, out var messages) ? messages.ToList() : []);
    }

    [HttpPost("push/{device}/responses")]
    public IActionResult SetResponses(string device, [FromBody] List<int> statuses)
    {
        _responses[device] = new(statuses);
        return Ok();
    }
}
