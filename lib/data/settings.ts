import "server-only";
import { sql, isDatabaseConfigured } from "@/lib/db";
import { DEFAULT_START_DATE, parseISODate } from "@/lib/dates";
import type { Settings } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  welcomeMessage:
    "Tohle je náš malý svět. Místo jen pro nás dva – pro dny, které počítáme, vzkazy, které si necháváme, a plány, na které se těšíme.",
  startDate: DEFAULT_START_DATE,
};

/** Veřejné nastavení (úvodní vzkaz + datum začátku). Při výpadku DB vrací výchozí hodnoty. */
export async function getSettings(): Promise<Settings> {
  if (!isDatabaseConfigured()) return DEFAULT_SETTINGS;
  try {
    const rows = await sql<{ key: string; value: string }>`
      SELECT key, value FROM app_settings WHERE key IN ('welcome_message', 'start_date')`;
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const startDate = map.get("start_date");
    return {
      welcomeMessage: map.get("welcome_message") ?? DEFAULT_SETTINGS.welcomeMessage,
      startDate: startDate && parseISODate(startDate) ? startDate : DEFAULT_SETTINGS.startDate,
    };
  } catch (error) {
    console.error("[settings] Nelze načíst nastavení z databáze:", error);
    return DEFAULT_SETTINGS;
  }
}
