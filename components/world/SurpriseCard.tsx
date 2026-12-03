"use client";

import { useState } from "react";
import type { PublicSurprise } from "@/lib/data/types";
import { formatDate } from "@/lib/format";
import { GiftIcon, LockIcon, SparkleIcon } from "@/components/Icons";

export function SurpriseCard({ surprise }: { surprise: PublicSurprise }) {
  const [open, setOpen] = useState(false);

  if (!surprise.isUnlocked) {
    return (
      <article className="rounded-[1.5rem] border border-dashed border-line bg-card/60 p-5">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-surface text-muted">
            <LockIcon size={22} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display font-semibold text-xl leading-snug text-ink/80">{surprise.title}</h2>
            {surprise.hint && <p className="mt-1 text-sm text-muted">{surprise.hint}</p>}
            <p className="mt-2 text-xs font-semibold text-rose-ink tabular-nums">
              {surprise.unlockDate ? `Otevře se ${formatDate(surprise.unlockDate)}` : "Otevře se, až přijde ten správný čas"}
            </p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`overflow-hidden rounded-[1.5rem] border transition-colors duration-500 ${
        open ? "border-rose/60 bg-card shadow-[var(--shadow-lift)]" : "border-line bg-card shadow-[var(--shadow-soft)]"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 p-5 text-left"
      >
        <span
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors duration-500 ${
            open ? "bg-rose text-white" : "bg-petal text-rose-ink"
          }`}
        >
          {open ? <SparkleIcon size={22} /> : <GiftIcon size={22} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display font-semibold text-xl leading-snug">{surprise.title}</span>
          <span className="mt-0.5 block text-sm text-muted">{open ? "Klepnutím zavřeš" : "Klepni a otevři"}</span>
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="mx-5 mb-5 rounded-2xl bg-petal/50 px-5 py-4">
            <p className="font-display font-semibold text-[1.25rem] leading-snug whitespace-pre-line text-ink">{surprise.content}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
