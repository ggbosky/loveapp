/**
 * Kalendářní výpočty pro počítadlo vztahu.
 * Vše pracuje s "čistými" daty (YYYY-MM-DD) bez časových zón, aby nevznikaly
 * posuny kvůli letnímu času. "Dnes" se určuje v časové zóně Europe/Prague.
 */

export const TIME_ZONE = "Europe/Prague";
export const DEFAULT_START_DATE = "2026-11-07";

export type CalendarDate = { y: number; m: number; d: number };

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseISODate(value: string): CalendarDate | null {
  const match = ISO_RE.exec(value);
  if (!match) return null;
  const date = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  if (date.m < 1 || date.m > 12 || date.d < 1 || date.d > daysInMonth(date.y, date.m)) return null;
  return date;
}

export function toISODate({ y, m, d }: CalendarDate): string {
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Pořadové číslo dne – pro přesný rozdíl ve dnech bez vlivu časových zón. */
export function dayNumber({ y, m, d }: CalendarDate): number {
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function diffInDays(from: CalendarDate, to: CalendarDate): number {
  return dayNumber(to) - dayNumber(from);
}

/**
 * Datum n-tého "měsíčního výročí". Pokud den v cílovém měsíci neexistuje
 * (např. začátek 31. 1. → únor), použije se poslední den daného měsíce.
 */
export function addMonthsClamped(start: CalendarDate, months: number): CalendarDate {
  const index = start.y * 12 + (start.m - 1) + months;
  const y = Math.floor(index / 12);
  const m = (index % 12) + 1;
  return { y, m, d: Math.min(start.d, daysInMonth(y, m)) };
}

/** Počet celých kalendářních měsíců mezi daty (nikoli dny / 30). */
export function fullMonthsBetween(start: CalendarDate, today: CalendarDate): number {
  if (dayNumber(today) < dayNumber(start)) return 0;
  let months = (today.y - start.y) * 12 + (today.m - start.m);
  while (months > 0 && dayNumber(addMonthsClamped(start, months)) > dayNumber(today)) months--;
  return months;
}

export type RelationshipStats = {
  started: boolean;
  /** Dny od začátku (den začátku = 0). Před začátkem záporné. */
  daysTogether: number;
  fullMonths: number;
  /** Dny navíc od posledního měsíčního výročí. */
  extraDays: number;
  lastMonthiversary: CalendarDate;
  nextMonthiversary: CalendarDate;
  nextMonthNumber: number;
  daysToNextMonth: number;
  /** 0–1: jak daleko jsme v aktuálním měsíci. */
  monthProgress: number;
  isMonthiversaryToday: boolean;
};

export function getRelationshipStats(startISO: string, todayISO: string): RelationshipStats {
  const start = parseISODate(startISO) ?? parseISODate(DEFAULT_START_DATE)!;
  const today = parseISODate(todayISO)!;
  const daysTogether = diffInDays(start, today);
  const started = daysTogether >= 0;
  const fullMonths = fullMonthsBetween(start, today);
  const lastMonthiversary = addMonthsClamped(start, fullMonths);
  const nextMonthiversary = addMonthsClamped(start, fullMonths + 1);
  const cycleLength = diffInDays(lastMonthiversary, nextMonthiversary);
  const extraDays = started ? diffInDays(lastMonthiversary, today) : 0;

  return {
    started,
    daysTogether,
    fullMonths,
    extraDays,
    lastMonthiversary,
    nextMonthiversary,
    nextMonthNumber: fullMonths + 1,
    daysToNextMonth: started ? diffInDays(today, nextMonthiversary) : diffInDays(today, start),
    monthProgress: started ? Math.min(1, extraDays / cycleLength) : 0,
    isMonthiversaryToday: started && fullMonths > 0 && extraDays === 0,
  };
}

/** Dnešní datum v Praze jako YYYY-MM-DD (en-CA formátuje právě takto). */
export function todayISO(timeZone = TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(),
  );
}
