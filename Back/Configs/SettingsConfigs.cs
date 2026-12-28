namespace Estud.Back.Configs;

public static class SettingsConfigs
{
    public static void AddSettingsConfigs(this WebApplicationBuilder builder)
    {
        builder.Services.AddSingleton<DnsSettings>();
        builder.Services.AddSingleton<PushSettings>();
        builder.Services.AddSingleton<AuthSettings>();
        builder.Services.AddSingleton<EmailSettings>();
        builder.Services.AddSingleton<StorageSettings>();
        builder.Services.AddSingleton<FrontendSettings>();
        builder.Services.AddSingleton<SocialLoginSettings>();
        builder.Services.AddSingleton<RateLimitingSettings>();

        StorageExtensions.ConfigurePublicBaseUrl(builder.Configuration.Storage.PublicBaseUrl);

        QuestPDF.Settings.License = QuestPDF.Infrastructure.LicenseType.Community;
    }
}
