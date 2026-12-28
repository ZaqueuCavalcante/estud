using Npgsql;
using System.Reflection;

namespace Estud.Back.Configs;

public static class ProductionScriptConfigs
{
    // Número arbitrário: só precisa ser o mesmo em todas as instâncias.
    private const long LockId = 7_283_645_190;

    public static async Task RunProductionScript(this WebApplication app)
    {
        if (!app.Environment.IsProduction()) return;

        await app.Services.GetRequiredService<NpgsqlDataSource>().RunProductionScript();
    }

    public static async Task RunProductionScript(this NpgsqlDataSource dataSource)
    {
        await using var connection = await dataSource.OpenConnectionAsync();
        await using var transaction = await connection.BeginTransactionAsync();

        // O IF NOT EXISTS não protege de duas instâncias criando a tabela ao mesmo tempo.
        await using var acquireLock = new NpgsqlCommand($"SELECT pg_advisory_xact_lock({LockId})", connection, transaction);
        await acquireLock.ExecuteNonQueryAsync();

        await using var script = new NpgsqlCommand(await ReadScript(), connection, transaction);
        await script.ExecuteNonQueryAsync();

        await transaction.CommitAsync();
    }

    private static async Task<string> ReadScript()
    {
        var assembly = Assembly.GetExecutingAssembly();
        var name = assembly.GetManifestResourceNames().Single(x => x.EndsWith("Scripts.production.sql"));

        using var reader = new StreamReader(assembly.GetManifestResourceStream(name)!);
        return await reader.ReadToEndAsync();
    }
}
