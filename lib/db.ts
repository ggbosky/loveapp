import "server-only";
import { neon } from "@neondatabase/serverless";

type Row = Record<string, unknown>;
type Executor = (text: string, values: unknown[]) => Promise<Row[]>;

let executor: Promise<Executor> | null = null;

function isLocalDatabase(url: string) {
  return /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(url) || process.env.DATABASE_DRIVER === "pg";
}

async function createExecutor(): Promise<Executor> {
  const url = databaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL není nastavená. Doplňte ji do .env.local nebo do Vercel Environment Variables.");
  }

  // Lokální vývoj proti běžnému Postgresu – klasický TCP pool.
  if (isLocalDatabase(url)) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5 });
    return async (text, values) => (await pool.query(text, values)).rows;
  }

  // Produkce (Vercel + Neon) – bezstavový HTTP driver, ideální pro serverless.
  const client = neon(url);
  return async (text, values) => (await client.query(text, values)) as Row[];
}

/**
 * Tagged template pro parametrizované dotazy:
 *   const rows = await sql<Note>`SELECT * FROM notes WHERE id = ${id}`;
 * Hodnoty se vždy posílají jako parametry ($1, $2…), nikdy se nevkládají do textu.
 */
export async function sql<T = Row>(strings: TemplateStringsArray, ...values: unknown[]): Promise<T[]> {
  const text = strings.reduce((acc, part, i) => acc + "$" + i + part);
  // Bez databáze aplikace jde otevřít: čtení vrací prázdno, zápis skončí srozumitelnou chybou.
  if (!isDatabaseConfigured()) {
    if (/^\s*(SELECT|WITH)\b/i.test(text)) return [];
    throw new Error(NO_DATABASE_MESSAGE);
  }
  executor ??= createExecutor();
  try {
    const run = await executor;
    return (await run(text, values)) as T[];
  } catch (error) {
    // Při chybě inicializace dovolíme příští pokus vytvořit spojení znovu.
    if (error instanceof Error && error.message.startsWith("DATABASE_URL")) executor = null;
    throw error;
  }
}

export const NO_DATABASE_MESSAGE = "Zatím není připojená databáze, takže se nic neuloží.";

/** DATABASE_URL, případně názvy, které používá integrace Neon / Vercel Postgres. */
export function databaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED || undefined;
}

export function isDatabaseConfigured() {
  return Boolean(databaseUrl());
}
