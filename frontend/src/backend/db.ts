import postgres from 'postgres';

let sqlInstance: postgres.Sql | null = null;

function getDatabaseUrl(): string {
  const url =
    (typeof process !== 'undefined' ? process.env.DATABASE_URL : undefined) ||
    import.meta.env?.DATABASE_URL;

  if (!url || !url.trim()) {
    throw new Error(
      'Missing DATABASE_URL environment variable. Please set DATABASE_URL in Vercel Environment Variables or local .env.'
    );
  }

  return url.trim();
}

export function getDb(): postgres.Sql {
  if (!sqlInstance) {
    sqlInstance = postgres(getDatabaseUrl(), {
      ssl: { rejectUnauthorized: false },
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
    });
  }
  return sqlInstance;
}

export async function checkDatabaseHealth(): Promise<'ONLINE_CONNECTED' | 'CONNECTION_DEGRADED'> {
  try {
    const sql = getDb();
    const res = await sql`SELECT 1 as alive`;
    return res && res.length > 0 ? 'ONLINE_CONNECTED' : 'CONNECTION_DEGRADED';
  } catch (err) {
    console.warn('[DB] PostgreSQL ping failed:', err);
    return 'CONNECTION_DEGRADED';
  }
}
