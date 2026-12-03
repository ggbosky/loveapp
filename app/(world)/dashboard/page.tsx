import type { Metadata } from "next";
import Link from "next/link";
import { TogetherSection } from "@/components/world/TogetherSection";
import { SectionHeader } from "@/components/world/SectionHeader";
import { NoteCard } from "@/components/world/NoteCard";
import { EmptyState } from "@/components/world/EmptyState";
import { CalendarHeartIcon, CheckIcon, GiftIcon, LockIcon } from "@/components/Icons";
import { getSettings } from "@/lib/data/settings";
import { getBucketItems, getPublicNotes, getPublicSurprises } from "@/lib/data/public";
import { todayISO } from "@/lib/dates";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Náš svět" };

export default async function DashboardPage() {
  const [settings, notes, surprises, bucket] = await Promise.all([
    getSettings(),
    getPublicNotes(1),
    getPublicSurprises(),
    getBucketItems(),
  ]);

  const unlocked = surprises.filter((s) => s.isUnlocked);
  const nextLocked = surprises.find((s) => !s.isUnlocked && s.unlockDate);
  const lockedCount = surprises.length - unlocked.length;
  const done = bucket.filter((b) => b.isDone).length;
  const openItems = bucket.filter((b) => !b.isDone).slice(0, 3);

  return (
    <main className="animate-fade">
      <header className="flex items-center justify-between pt-6 pb-5">
        <div>
          <p className="eyebrow">Our Little World</p>
          <h1 className="mt-1.5 text-[2.375rem] leading-none">Náš malý svět</h1>
        </div>
        <Link
          href="/"
          aria-label="Zpět na úvod"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card text-burgundy"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
            <path
              d="M12 20s-7.5-4.4-7.5-9.7C4.5 7.6 6.5 5.5 9 5.5c1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.5 0 4.5 2.1 4.5 4.8 0 5.3-7.5 9.7-7.5 9.7z"
              fill="currentColor"
            />
          </svg>
        </Link>
      </header>

      <TogetherSection
        startDate={settings.startDate}
        serverToday={todayISO()}
        hasUnlockedSurprise={unlocked.length > 0}
      />

      {/* Little Notes */}
      <section className="mt-10">
        <SectionHeader eyebrow="Little Notes" title="Malé vzkazy" href="/notes" />
        {notes[0] ? (
          <NoteCard note={notes[0]} tone="blush" />
        ) : (
          <EmptyState title="Zatím ticho" text="Brzy se tu objeví první vzkaz." />
        )}
      </section>

      {/* Surprise Box */}
      <section className="mt-10">
        <SectionHeader eyebrow="Surprise Box" title="Krabička překvapení" href="/surprises" linkLabel="Otevřít" />
        <Link href="/surprises" className="card flex items-center gap-4 p-5 transition-shadow hover:shadow-[var(--shadow-lift)]">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-surface text-burgundy">
            <GiftIcon size={26} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[0.9375rem] font-semibold tabular-nums">
              {surprises.length === 0
                ? "Krabička je zatím prázdná"
                : `${unlocked.length} odemčeno · ${lockedCount} čeká`}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
              {nextLocked ? (
                <>
                  <LockIcon size={14} />
                  <span className="tabular-nums">Další se otevře {formatDate(nextLocked.unlockDate)}</span>
                </>
              ) : lockedCount > 0 ? (
                "Některá se otevřou, až přijde ten správný čas."
              ) : (
                "Něco hezkého se tu brzy objeví."
              )}
            </span>
          </span>
        </Link>
      </section>

      {/* Bucket List */}
      <section className="mt-10">
        <SectionHeader eyebrow="Our Bucket List" title="Naše společná přání" href="/bucket-list" />
        <div className="card p-5">
          {bucket.length === 0 ? (
            <p className="text-sm text-muted">Seznam přání je zatím prázdný.</p>
          ) : (
            <>
              <div className="flex items-baseline justify-between">
                <p className="text-[0.9375rem] font-semibold tabular-nums">
                  {done} z {bucket.length} splněno
                </p>
                <p className="text-xs text-muted tabular-nums">{Math.round((done / bucket.length) * 100)} %</p>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface">
                <div className="h-full rounded-full bg-gold" style={{ width: `${(done / bucket.length) * 100}%` }} />
              </div>
              <ul className="mt-4 divide-y divide-line">
                {openItems.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3 text-[0.9375rem]">
                    <span className="h-5 w-5 shrink-0 rounded-full border border-gold/70" aria-hidden />
                    <span className="min-w-0 flex-1">{item.title}</span>
                  </li>
                ))}
                {openItems.length === 0 && (
                  <li className="flex items-center gap-2 py-3 text-sm text-muted">
                    <CheckIcon size={16} className="text-gold-ink" /> Všechno splněno – čas na nová přání.
                  </li>
                )}
              </ul>
            </>
          )}
        </div>
      </section>

      {/* Date Planner */}
      <section className="mt-10">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-burgundy px-6 pt-7 pb-6 text-bg shadow-[var(--shadow-lift)]">
          <span
            aria-hidden
            className="absolute -top-16 -right-14 h-48 w-48 rounded-full border border-gold/30"
          />
          <span aria-hidden className="absolute -top-8 -right-6 h-32 w-32 rounded-full border border-gold/20" />
          <p className="eyebrow relative !text-gold">Date Planner</p>
          <h2 className="relative mt-2 text-[2rem] leading-tight">Naplánujeme rande?</h2>
          <p className="relative mt-2 text-[0.9375rem] leading-relaxed text-bg/80">
            Šest krátkých kroků a vysněné rande je na světě. Zbytek nech na mně.
          </p>
          <Link href="/planner" className="btn relative mt-5 w-full bg-gold text-ink hover:bg-[#d2ab7f]">
            <CalendarHeartIcon size={20} />
            Začít plánovat
          </Link>
        </div>
      </section>
    </main>
  );
}
