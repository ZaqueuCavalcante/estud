using System.Text;
using System.Buffers.Text;
using System.Buffers.Binary;
using System.Net.Http.Json;
using Estud.Fakes.Push;
using Newtonsoft.Json.Linq;
using System.Security.Cryptography;

namespace Estud.Tests.Base;

/// <summary>
/// Aparelho de teste: tem as chaves que o navegador geraria e consegue ler os pushes que recebeu.
/// </summary>
public class PushDevice
{
    private static readonly HttpClient Http = new() { BaseAddress = new Uri(FakesFactory.Url) };

    private readonly byte[] _publicKey;
    private readonly string _id = Guid.NewGuid().ToString("N");
    private readonly byte[] _auth = RandomNumberGenerator.GetBytes(16);
    private readonly ECDiffieHellman _key = ECDiffieHellman.Create(ECCurve.NamedCurves.nistP256);

    public PushDevice()
    {
        var point = _key.ExportParameters(false).Q;
        _publicKey = [0x04, .. point.X!, .. point.Y!];
    }

    public string Endpoint => $"{FakesFactory.Url}/push/{_id}";
    public string P256dh => Base64Url.EncodeToString(_publicKey);
    public string Auth => Base64Url.EncodeToString(_auth);

    public async Task WillRespond(params int[] statuses)
    {
        var response = await Http.PostAsJsonAsync($"push/{_id}/responses", statuses);
        response.EnsureSuccessStatusCode();
    }

    public async Task<List<PushFakeMessage>> GetMessages()
    {
        return (await Http.GetFromJsonAsync<List<PushFakeMessage>>($"push/{_id}"))!;
    }

    public async Task<List<JToken>> GetPushes()
    {
        var messages = await GetMessages();
        return messages.ConvertAll(x => JToken.Parse(Decrypt(x.Body)));
    }

    /// <summary>
    /// RFC 8291 (aes128gcm).
    /// </summary>
    private string Decrypt(byte[] body)
    {
        var salt = body[..16];
        var keyLength = body[20];
        var senderKey = body[21..(21 + keyLength)];
        var record = body[(21 + keyLength)..];
        BinaryPrimitives.ReadInt32BigEndian(body.AsSpan(16, 4)).Should().BeGreaterThanOrEqualTo(record.Length);

        using var sender = ECDiffieHellman.Create(new ECParameters
        {
            Curve = ECCurve.NamedCurves.nistP256,
            Q = new ECPoint { X = senderKey[1..33], Y = senderKey[33..65] },
        });

        var sharedSecret = _key.DeriveRawSecretAgreement(sender.PublicKey);
        byte[] keyInfo = [.. Encoding.ASCII.GetBytes("WebPush: info\0"), .. _publicKey, .. senderKey];
        var inputKey = HKDF.DeriveKey(HashAlgorithmName.SHA256, sharedSecret, 32, _auth, keyInfo);
        var contentKey = HKDF.DeriveKey(HashAlgorithmName.SHA256, inputKey, 16, salt, Encoding.ASCII.GetBytes("Content-Encoding: aes128gcm\0"));
        var nonce = HKDF.DeriveKey(HashAlgorithmName.SHA256, inputKey, 12, salt, Encoding.ASCII.GetBytes("Content-Encoding: nonce\0"));

        var plaintext = new byte[record.Length - 16];
        using var aes = new AesGcm(contentKey, 16);
        aes.Decrypt(nonce, record[..^16], record[^16..], plaintext);

        return Encoding.UTF8.GetString(plaintext).TrimEnd('\0', '\u0002');
    }
}
