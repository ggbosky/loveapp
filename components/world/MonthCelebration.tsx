"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { RelationshipStats } from "@/lib/dates";
import { dny, formatDate, mesice, monthLabel } from "@/lib/format";
import { CloseIcon } from "@/components/Icons";
import { MiniHeart } from "@/components/Heart";

type Props = { stats: RelationshipStats; startDate: string; hasUnlockedSurprise: boolean };

const HEARTS = [
  { left: "8%", delay: "0s", size: 12 },
  { left: "24%", delay: "0.9s", size: 9 },
  { left: "42%", delay: "1.6s", size: 14 },
  { left: "60%", delay: "0.4s", size: 10 },
  { left: "76%", delay: "1.2s", size: 12 },
  { left: "90%", delay: "2s", size: 8 },
];

/** Oslava nového společného měsíce – zobrazí se týden po dosažení, dokud ji nezavřete. */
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
    ? `Dnes jsme spolu přesně ${isYear ? monthLabel(n) : `${n} ${mesice(n)}`}!`
    : isYear
      ? `Máme za sebou ${monthLabel(n)}!`
      : `Máme za sebou ${n}. společný měsíc!`;

  return (
    <section
      className="relative mb-4 overflow-hidden rounded-[1.625rem] bg-gradient-to-br from-[#FF5F7E] to-rose px-5 pt-5 pb-5 text-white shadow-[var(--shadow-lift)] animate-rise"
      aria-live="polite"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {HEARTS.map((h, i) => (
          <span key={i} className="absolute bottom-2 animate-float text-white/70" style={{ left: h.left, animationDelay: h.delay }}>
            <MiniHeart size={h.size} />
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={dismiss}
        className="absolute top-1.5 right-1.5 grid h-11 w-11 place-items-center rounded-full text-white/80 hover:text-white"
        aria-label="Zavřít oslavu"
      >
        <CloseIcon size={18} />
      </button>
      <div className="relative">
        <h2 className="pr-8 text-[1.5rem] leading-tight">{title}</h2>
        <p className="mt-1.5 text-[0.9375rem] text-white/90">
          {formatDate(stats.lastMonthiversary)} · <span className="tabular-nums">{stats.daysTogether}</span>{" "}
          {dny(stats.daysTogether)} spolu a každý z nich stál za to.
        </p>
        {hasUnlockedSurprise && (
          <Link href="/surprises" className="btn mt-4 min-h-11 bg-white px-5 py-2 text-[0.9375rem] text-rose-ink">
            Mrkni do překvapení
          </Link>
        )}
      </div>
    </section>
  );
}
