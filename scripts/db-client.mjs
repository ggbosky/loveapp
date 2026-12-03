import pg from "pg";

/** Vytvoří pg klienta pro skripty (funguje s Neon i lokálním Postgresem). */
export function createClient() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED;
  if (!connectionString) return null;
  const isLocal = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(connectionString);
  return new pg.Client({
    connectionString,
    ssl: isLocal || /sslmode=disable/.test(connectionString) ? false : { rejectUnauthorized: true },
  });
}
