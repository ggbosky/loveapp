// Vloží ukázková data (jen do prázdných tabulek).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "./db-client.mjs";

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "seed.sql");
const client = createClient();
if (!client) {
  console.error("[seed] Chybí DATABASE_URL.");
  process.exit(1);
}
await client.connect();
try {
  await client.query(await readFile(file, "utf8"));
  console.log("[seed] Ukázková data vložena.");
} finally {
  await client.end();
}
