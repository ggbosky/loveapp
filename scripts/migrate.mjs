// Spustí všechny dosud neaplikované migrace z db/migrations (v abecedním pořadí).
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "./db-client.mjs";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "migrations");
const ifConfigured = process.argv.includes("--if-configured");

const client = createClient();
if (!client) {
  if (ifConfigured) {
    console.log("[migrate] DATABASE_URL není nastavená – migrace přeskočeny.");
    process.exit(0);
  }
  console.error("[migrate] Chybí DATABASE_URL (nastavte ji v .env.local).");
  process.exit(1);
}

await client.connect();
try {
  await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const { rows } = await client.query("SELECT name FROM schema_migrations");
  const applied = new Set(rows.map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = await readFile(path.join(dir, file), "utf8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
      await client.query("COMMIT");
      console.log(`[migrate] ✓ ${file}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
  console.log("[migrate] Databáze je aktuální.");
} finally {
  await client.end();
}
