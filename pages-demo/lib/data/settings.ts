import type { Settings } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  welcomeMessage:
    "Tohle je náš malý svět. Místo jen pro nás dva – pro dny, které počítáme, vzkazy, které si necháváme, a plány, na které se těšíme.",
  startDate: "2026-11-07",
};

export async function getSettings(): Promise<Settings> {
  return DEFAULT_SETTINGS;
}
