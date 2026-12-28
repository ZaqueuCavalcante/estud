using Npgsql;
using Estud.Back.Configs;

namespace Estud.Tests.Integration;

public partial class IntegrationTests
{
    [Test]
    public async Task ProductionScript_Should_create_the_same_schema_as_ef_and_keep_data_when_running_again()
    {
        // Arrange
        var testsDb = new DatabaseFactory().ConnectionString;
        var efSchema = await GetPushSubscriptionsSchema(testsDb);

        var name = $"estud-script-{Guid.NewGuid():N}";
        await ExecuteSql(testsDb, $"CREATE DATABASE \"{name}\"");
        var connectionString = new NpgsqlConnectionStringBuilder(testsDb) { Database = name, Pooling = false }.ConnectionString;

        try
        {
            await ExecuteSql(connectionString, @"
                CREATE SCHEMA estud;
                CREATE TABLE estud.users (id integer PRIMARY KEY);
                INSERT INTO estud.users (id) VALUES (1);
            ");
            await using var dataSource = NpgsqlDataSource.Create(connectionString);

            // Act
            await Task.WhenAll(dataSource.RunProductionScript(), dataSource.RunProductionScript());
            await ExecuteSql(connectionString, @"
                INSERT INTO estud.push_subscriptions (user_id, endpoint, p256dh, auth, created_at)
                VALUES (1, 'endpoint', 'p256dh', 'auth', now())
            ");
            await dataSource.RunProductionScript();

            // Assert
            (await GetPushSubscriptionsSchema(connectionString)).Should().Equal(efSchema);

            await using var count = dataSource.CreateCommand("SELECT count(*) FROM estud.push_subscriptions");
            (await count.ExecuteScalarAsync()).Should().Be(1L);
        }
        finally
        {
            await ExecuteSql(testsDb, $"DROP DATABASE \"{name}\" WITH (FORCE)");
        }
    }

    private static async Task ExecuteSql(string connectionString, string sql)
    {
        await using var dataSource = NpgsqlDataSource.Create(connectionString);
        await using var command = dataSource.CreateCommand(sql);
        await command.ExecuteNonQueryAsync();
    }

    private static async Task<List<string>> GetPushSubscriptionsSchema(string connectionString)
    {
        await using var dataSource = NpgsqlDataSource.Create(connectionString);
        await using var command = dataSource.CreateCommand(@"
            SELECT concat_ws(' ', column_name, data_type, is_nullable, identity_generation)
            FROM information_schema.columns
            WHERE table_schema = 'estud' AND table_name = 'push_subscriptions'
            UNION ALL
            SELECT indexdef FROM pg_indexes WHERE schemaname = 'estud' AND tablename = 'push_subscriptions'
            UNION ALL
            SELECT concat_ws(' ', conname, pg_get_constraintdef(oid))
            FROM pg_constraint
            WHERE conrelid = 'estud.push_subscriptions'::regclass
            ORDER BY 1
        ");

        var lines = new List<string>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync()) lines.Add(reader.GetString(0));
        return lines;
    }
}
