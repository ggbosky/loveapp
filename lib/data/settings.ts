import "server-only";
import { sql, isDatabaseConfigured } from "@/lib/db";
import { DEFAULT_START_DATE, parseISODate } from "@/lib/dates";
import type { Settings } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  welcomeMessage:
    "Zlato, čas letí jako voda a brzy budeme slavit naše výročí, tak jsem vytvořil tuhle aplikaci, která ti bude pomáhat, když ti nebude nejlíp, kam budeš moct psát nějaké hezké vzkazíky, co uvidím jenom já, budeš si tam moci vylívat svoje srdíčko, můžeme tam přidávat naše společné fotečky, vzpomínky a zároveň tam můžeme naplánovat to nejkrásnější rande. Kytičky jsou krásný, plyšáci taky, ale kdo má takovou vymoženost. :)",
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
