namespace Estud.Fakes.Push;

public class PushFakeMessage
{
    public string Authorization { get; set; }
    public string ContentEncoding { get; set; }
    public string TimeToLive { get; set; }
    public string Urgency { get; set; }
    public byte[] Body { get; set; }
}
