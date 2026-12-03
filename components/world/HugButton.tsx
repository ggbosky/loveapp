"use client";

import { useState, useTransition } from "react";
import { needHug, type HugResult } from "@/lib/actions/world";
import { PEOPLE, type Person } from "@/lib/people";
import { HeartGlyph } from "@/components/Heart";

/** "Potřebuju obejmout" – ukáže povzbuzení od toho druhého a pošle mu upozornění. */
export function HugButton({ other }: { other: Person }) {
  const [result, setResult] = useState<HugResult | null>(null);
  const [pending, start] = useTransition();
  const name = PEOPLE[other];

  if (result) {
    return (
      <div className="card animate-rise px-5 pt-6 pb-5 text-center">
        <HeartGlyph size={56} className="mx-auto animate-breathe" />
        {result.ok && result.message ? (
          <>
            <p className="mt-4 font-display text-[1.3125rem] leading-snug font-bold whitespace-pre-line">{result.message}</p>
            <p className="mt-3 text-sm font-semibold" style={{ color: name.color }}>
              — {name.name}
            </p>
          </>
        ) : (
          <p className="mt-4 font-display text-[1.1875rem] leading-snug font-bold">
            {result.ok ? `${name.name} o tom teď ví a brzy se ozve. Objímám.` : result.error}
          </p>
        )}
        <button type="button" onClick={() => setResult(null)} className="btn btn-ghost mt-3 w-full text-[0.9375rem]">
          {result.ok && result.message ? "Děkuju" : "Zavřít"}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => setResult(await needHug()))}
      className="flex min-h-[84px] w-full items-center gap-4 rounded-[1.625rem] bg-gradient-to-br from-[#FF5F7E] to-rose px-5 py-4 text-left text-white shadow-[var(--shadow-lift)] transition-transform active:scale-[0.98] disabled:opacity-70"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white">
        <HeartGlyph size={30} />
      </span>
      <span>
        <span className="block font-display text-[1.25rem] leading-tight font-extrabold">
          {pending ? "Posílám objetí…" : "Potřebuju obejmout"}
        </span>
        <span className="mt-0.5 block text-sm text-white/85">Když ti není nejlíp. {name.name} se to hned dozví.</span>
      </span>
    </button>
  );
}
