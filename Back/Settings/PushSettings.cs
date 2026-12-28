namespace Estud.Back.Settings;

public class PushSettings : SettingsBase
{
    private static readonly string[] _allowedHosts =
    [
        "fcm.googleapis.com",
        "jmt17.google.com",
        "push.apple.com",
        "push.services.mozilla.com",
        "notify.windows.com",
    ];

    /// <summary>
    /// Contato do servidor exigido pelos serviços de push (https: ou mailto:).
    /// </summary>
    public string Subject { get; set; }
    public string PublicKey { get; set; }
    public string PrivateKey { get; set; }

    /// <summary>
    /// Serviço de push local, usado só em desenvolvimento e testes.
    /// </summary>
    public string? FakeServiceUrl { get; set; }

    public bool Enabled => PublicKey.HasValue() && PrivateKey.HasValue();

    public PushSettings(IConfiguration configuration)
    {
        configuration.GetSection("Push").Bind(this);

        if (PublicKey.HasValue() || PrivateKey.HasValue())
        {
            RequireNonEmpty(Subject);
            RequireNonEmpty(PublicKey);
            RequireNonEmpty(PrivateKey);
        }
    }

    /// <summary>
    /// O endpoint vem do cliente e o servidor faz POST nele: sem esta lista daria para alcançar a rede interna.
    /// </summary>
    public bool IsAllowedEndpoint(string endpoint)
    {
        if (FakeServiceUrl.HasValue() && endpoint.StartsWith(FakeServiceUrl!, StringComparison.Ordinal)) return true;

        if (!Uri.TryCreate(endpoint, UriKind.Absolute, out var uri)) return false;
        if (uri.Scheme != Uri.UriSchemeHttps || !uri.IsDefaultPort || uri.UserInfo.HasValue()) return false;

        return _allowedHosts.Any(host => uri.Host == host || uri.Host.EndsWith($".{host}", StringComparison.Ordinal));
    }
}
