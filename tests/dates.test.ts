import { test } from "node:test";
import assert from "node:assert/strict";
import { getRelationshipStats, toISODate } from "../lib/dates.ts";

const stats = getRelationshipStats;

test("počítá dny a celé kalendářní měsíce", () => {
  const r = stats("2026-11-07", "2026-12-03");
  assert.equal(r.daysTogether, 26);
  assert.equal(r.fullMonths, 0);
  assert.equal(r.daysToNextMonth, 4);
  assert.equal(toISODate(r.nextMonthiversary), "2026-12-07");
});

test("měsíční výročí přesně v daný den", () => {
  const r = stats("2026-11-07", "2026-12-07");
  assert.equal(r.fullMonths, 1);
  assert.equal(r.extraDays, 0);
  assert.equal(r.isMonthiversaryToday, true);
  assert.equal(r.daysToNextMonth, 31);
});

test("den, který v měsíci neexistuje, se posune na poslední den měsíce", () => {
  assert.equal(stats("2026-01-31", "2026-02-28").fullMonths, 1);
  assert.equal(stats("2026-01-31", "2026-03-30").fullMonths, 1);
  assert.equal(stats("2026-01-31", "2026-03-31").fullMonths, 2);
  assert.equal(stats("2024-02-29", "2025-02-28").fullMonths, 12);
});

test("před začátkem vztahu odpočítává dny do začátku", () => {
  const r = stats("2026-11-07", "2026-11-01");
  assert.equal(r.started, false);
  assert.equal(r.daysToNextMonth, 6);
});

test("změna letního času neovlivní počet dní", () => {
  assert.equal(stats("2026-03-29", "2026-10-26").daysTogether, 211);
});
