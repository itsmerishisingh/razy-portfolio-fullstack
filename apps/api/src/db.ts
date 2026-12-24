import { Pool } from 'pg';

/**
 * Postgres pool factory. Returns null when DATABASE_URL is unset — the app
 * then runs in honest-inactive mode (health reports dbConfigured: false,
 * DB endpoints return 503 db_not_configured).
 */
export function createPool(databaseUrl: string | null): Pool | null {
  if (!databaseUrl) return null;

  const needsSsl =
    /sslmode=require/i.test(databaseUrl) || /\.supabase\.(co|com)/i.test(databaseUrl);

  return new Pool({
    connectionString: databaseUrl,
    // Supabase requires TLS; its pooler cert chain is not in Node's default
    // store on every host, hence rejectUnauthorized: false for that case.
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });
}
