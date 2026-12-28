using Estud.Back.Settings;
using Microsoft.Extensions.Configuration;

namespace Estud.Tests.Settings;

public class PushSettingsUnitTests
{
    [Test]
    public void Should_be_disabled_without_keys()
    {
        // Arrange / Act
        var settings = CreateSettings();

        // Assert
        settings.Enabled.Should().BeFalse();
    }

    [TestCase(null, "public", "private")]
    [TestCase("https://estud.com.br", "public", null)]
    [TestCase("https://estud.com.br", null, "private")]
    public void Should_require_all_values_when_any_key_is_set(string? subject, string? publicKey, string? privateKey)
    {
        // Arrange / Act
        var create = () => CreateSettings(subject, publicKey, privateKey);

        // Assert
        create.Should().Throw<InvalidOperationException>();
    }

    [Test]
    public void Should_not_allow_local_endpoints_outside_tests()
    {
        // Arrange
        var settings = CreateSettings("https://estud.com.br", "public", "private");

        // Act / Assert
        settings.Enabled.Should().BeTrue();
        settings.IsAllowedEndpoint("http://localhost:5678/push/abc").Should().BeFalse();
        settings.IsAllowedEndpoint("https://web.push.apple.com/abc").Should().BeTrue();
    }

    private static PushSettings CreateSettings(string? subject = null, string? publicKey = null, string? privateKey = null)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Push:Subject"] = subject,
                ["Push:PublicKey"] = publicKey,
                ["Push:PrivateKey"] = privateKey,
            })
            .Build();

        return new PushSettings(configuration);
    }
}
