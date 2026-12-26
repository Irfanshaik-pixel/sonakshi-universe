import fs from 'node:fs';
import path from 'node:path';
import { getDatabasePool, isDatabaseConfigured } from './pool.ts';

let migrationPromise: Promise<void> | null = null;
let migratedOnce = false;

export async function ensureChamberMigrations(): Promise<void> {
  if (!isDatabaseConfigured()) {
    return;
  }
  if (migratedOnce) {
    return;
  }
  if (migrationPromise) {
    return migrationPromise;
  }

  migrationPromise = (async () => {
    const pool = getDatabasePool();
    if (!pool) return;

    const migrationsDir = path.resolve(process.cwd(), 'server', 'db', 'migrations');
    const sqlFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    const client = await pool.connect();
    try {
      for (const fileName of sqlFiles) {
        const version = fileName.replace(/\.sql$/, '');
        const fullPath = path.join(migrationsDir, fileName);
        const sql = fs.readFileSync(fullPath, 'utf8');

        await client.query('BEGIN');
        try {
          // Ensure migrations table exists before checking version
          await client.query(`
            CREATE TABLE IF NOT EXISTS chamber_schema_migrations (
              version TEXT PRIMARY KEY,
              applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
          `);
          const existing = await client.query(
            'SELECT version FROM chamber_schema_migrations WHERE version = $1',
            [version]
          );
          if (existing.rowCount === 0) {
            await client.query(sql);
            await client.query(
              'INSERT INTO chamber_schema_migrations (version) VALUES ($1) ON CONFLICT DO NOTHING',
              [version]
            );
            console.info(`[CHAMBER_DB] Applied migration ${version}`);
          }
          await client.query('COMMIT');
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        }
      }
      migratedOnce = true;
    } finally {
      client.release();
    }
  })();

  try {
    await migrationPromise;
  } catch (err) {
    migrationPromise = null;
    throw err;
  }
}
