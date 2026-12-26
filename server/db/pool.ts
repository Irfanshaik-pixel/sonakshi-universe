import { Pool, type PoolClient } from 'pg';

let poolInstance: Pool | null = null;

function normalizeDatabaseUrl(): string {
  return (process.env.DATABASE_URL || '').trim();
}

export function isDatabaseConfigured(): boolean {
  return normalizeDatabaseUrl().length > 0;
}

function shouldUseSsl(connectionString: string): boolean {
  if (/sslmode=disable/i.test(connectionString)) return false;
  if (/localhost|127\.0\.0\.1/i.test(connectionString) && process.env.DATABASE_SSL !== 'true') {
    return false;
  }
  return (
    process.env.NODE_ENV === 'production' ||
    process.env.RENDER === 'true' ||
    /sslmode=require/i.test(connectionString) ||
    /\.render\.com/i.test(connectionString)
  );
}

export function getDatabasePool(): Pool | null {
  const connectionString = normalizeDatabaseUrl();
  if (!connectionString) return null;

  if (!poolInstance) {
    const useSsl = shouldUseSsl(connectionString);
    poolInstance = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: useSsl
        ? {
            rejectUnauthorized: process.env.DATABASE_SSL_STRICT === 'true',
          }
        : undefined,
    });

    poolInstance.on('error', (err) => {
      console.error('[CHAMBER_DB]', 'Unexpected PostgreSQL pool error:', err.message);
    });
  }

  return poolInstance;
}

export async function withChamberTransaction<T>(
  work: (client: PoolClient) => Promise<T>
): Promise<T> {
  const pool = getDatabasePool();
  if (!pool) {
    throw new DatabaseUnavailableError('PostgreSQL DATABASE_URL is not configured.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Ignore rollback failures on broken sockets
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function checkDatabaseHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, connected: false };
  }
  const pool = getDatabasePool();
  if (!pool) {
    return { configured: false, connected: false };
  }
  try {
    await pool.query('SELECT 1');
    return { configured: true, connected: true };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      error: err instanceof Error ? err.message : 'Connection failed',
    };
  }
}

export class DatabaseUnavailableError extends Error {
  public readonly statusCode = 503;

  constructor(message = 'Secret Chamber database is temporarily unavailable.') {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}
