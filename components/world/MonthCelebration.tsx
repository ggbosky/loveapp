"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { RelationshipStats } from "@/lib/dates";
import { dny, formatDate, mesice, monthLabel } from "@/lib/format";
import { CloseIcon, SparkleIcon } from "@/components/Icons";

type Props = { stats: RelationshipStats; startDate: string; hasUnlockedSurprise: boolean };

const SPARKS = [
  { left: "12%", delay: "0s", size: 5 },
  { left: "28%", delay: "0.9s", size: 4 },
  { left: "47%", delay: "1.6s", size: 6 },
  { left: "63%", delay: "0.4s", size: 4 },
  { left: "79%", delay: "1.2s", size: 5 },
  { left: "90%", delay: "2s", size: 3 },
];

/** Jemná oslava nového společného měsíce – zobrazí se týden po dosažení, dokud ji nezavřete. */
export function MonthCelebration({ stats, startDate, hasUnlockedSurprise }: Props) {
  const key = `olw-celebrated:${startDate}:${stats.fullMonths}`;
  const eligible = stats.started && stats.fullMonths >= 1 && stats.extraDays <= 6;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!eligible) return;
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(key) === "1";
    } catch {
      /* soukromý režim – ignorujeme */
    }
    // Stav závisí na localStorage, který je dostupný až po hydrataci.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisible(!dismissed);
  }, [eligible, key]);

  if (!eligible || !visible) return null;

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(key, "1");
    } catch {
      /* ignorujeme */
    }
  }

  const n = stats.fullMonths;
  const isYear = n % 12 === 0;
  const title = stats.isMonthiversaryToday
    ? `Dnes jsme spolu přesně ${isYear ? monthLabel(n) : `${n}\u00A0${mesice(n)}`}`
    : isYear
      ? `Máme za sebou ${monthLabel(n)}`
      : `Máme za sebou ${n}.\u00A0společný měsíc`;

  return (
    <section
      className="relative mb-5 overflow-hidden rounded-[1.5rem] border border-gold/50 bg-blush/70 px-6 pt-6 pb-5 animate-rise"
      aria-live="polite"
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-full">
        {SPARKS.map((s, i) => (
          <span
            key={i}
            className="absolute bottom-3 rounded-full bg-gold animate-float"
            style={{ left: s.left, width: s.size, height: s.size, animationDelay: s.delay }}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="absolute top-2 right-2 grid h-11 w-11 place-items-center rounded-full text-muted hover:text-ink"
        aria-label="Zavřít oslavu"
      >
        <CloseIcon size={18} />
      </button>
      <div className="relative">
        <p className="eyebrow flex items-center gap-1.5">
          <SparkleIcon size={14} /> Malá oslava
        </p>
        <h2 className="mt-2 pr-8 text-[1.75rem] leading-tight text-burgundy">{title}</h2>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink/80">
          {formatDate(stats.lastMonthiversary)} · <span className="tabular-nums">{stats.daysTogether}</span>{" "}
          {dny(stats.daysTogether)} spolu a každý z nich stál za to.
        </p>
        {hasUnlockedSurprise && (
          <Link href="/surprises" className="btn btn-secondary mt-4 min-h-11 px-5 py-2 text-sm">
            Mrkni do Surprise Boxu
          </Link>
        )}
      </div>
    </section>
  );
}
