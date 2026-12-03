import { parseISODate, type CalendarDate } from "./dates";

const NBSP = " ";

/** Česká plurálová pravidla: 1 / 2–4 / 0 a 5+. */
export function plural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n);
  if (abs === 1) return one;
  if (abs >= 2 && abs <= 4) return few;
  return many;
}

export const dny = (n: number) => plural(n, "den", "dny", "dní");
export const mesice = (n: number) => plural(n, "měsíc", "měsíce", "měsíců");

/** "za 1 den", "za 3 dny", "za 5 dní" */
export const zaDni = (n: number) => `za${NBSP}${n}${NBSP}${dny(n)}`;

/** 7. 11. 2026 (s pevnými mezerami, aby se datum nezalomilo) */
export function formatDate(value: CalendarDate | string | null | undefined): string {
  if (!value) return "";
  const date = typeof value === "string" ? parseISODate(value.slice(0, 10)) : value;
  if (!date) return "";
  return `${date.d}.${NBSP}${date.m}.${NBSP}${date.y}`;
}

const MONTHS_GENITIVE = [
  "ledna", "února", "března", "dubna", "května", "června",
  "července", "srpna", "září", "října", "listopadu", "prosince",
];

/** 7. listopadu 2026 */
export function formatDateLong(value: CalendarDate | string): string {
  const date = typeof value === "string" ? parseISODate(value.slice(0, 10)) : value;
  if (!date) return "";
  return `${date.d}.${NBSP}${MONTHS_GENITIVE[date.m - 1]}${NBSP}${date.y}`;
}

/** Formát časového razítka z DB (YYYY-MM-DD HH:MI) pro administraci. */
export function formatDateTime(value: string): string {
  const [datePart, timePart] = value.split(" ");
  return `${formatDate(datePart)}${timePart ? `, ${timePart}` : ""}`;
}

/** Pořadová čísla měsíců: "1. měsíc", u celých let "1 rok", "2 roky"… */
export function monthLabel(n: number): string {
  if (n > 0 && n % 12 === 0) {
    const years = n / 12;
    return `${years}${NBSP}${plural(years, "rok", "roky", "let")}`;
  }
  return `${n}.${NBSP}měsíc`;
}
