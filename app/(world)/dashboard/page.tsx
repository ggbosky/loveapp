import type { Metadata } from "next";
import Link from "next/link";
import { TogetherSection } from "@/components/world/TogetherSection";
import { PlanDateButton } from "@/components/world/PlanDateButton";
import { ChevronRightIcon, GiftIcon, LockIcon, NoteIcon, StarIcon } from "@/components/Icons";
import { MiniHeart } from "@/components/Heart";
import { getSettings } from "@/lib/data/settings";
import { getBucketItems, getPublicNotes, getPublicSurprises } from "@/lib/data/public";
import { todayISO } from "@/lib/dates";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Náš svět" };

function WidgetTitle({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1.5 font-display text-[0.9375rem] font-bold text-rose-ink">
      {icon}
      {label}
    </span>
  );
}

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
  const nextWish = bucket.find((b) => !b.isDone);
  const note = notes[0];

  return (
    <main className="animate-fade">
      <header className="flex items-end justify-between pt-5 pb-4">
        <div>
          <p className="eyebrow">Our Little World</p>
          <h1 className="text-[2.125rem] leading-tight">Náš svět</h1>
        </div>
        <Link href="/" aria-label="Zpět na úvod" className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-[var(--shadow-soft)]">
          <MiniHeart size={20} className="text-heart" />
        </Link>
      </header>

      <TogetherSection startDate={settings.startDate} serverToday={todayISO()} hasUnlockedSurprise={unlocked.length > 0}>
        <PlanDateButton />
      </TogetherSection>

      <section className="mt-8 space-y-3" aria-label="Náš malý svět">
        {/* Little Notes */}
        <Link href="/notes" className="card block p-5 transition-transform active:scale-[0.98]">
          <div className="flex items-center justify-between">
            <WidgetTitle icon={<NoteIcon size={18} />} label="Vzkazy" />
            <ChevronRightIcon size={18} className="text-muted" />
          </div>
          {note ? (
            <>
              <p className="mt-3 font-display text-[1.25rem] leading-snug font-semibold whitespace-pre-line">{note.body}</p>
              <p className="mt-3 text-sm text-muted">
                {note.signature && <span className="font-semibold text-rose-ink">{note.signature} · </span>}
                <span className="tabular-nums">{formatDate(note.createdAt)}</span>
              </p>
            </>
          ) : (
            <p className="mt-3 text-[0.9375rem] text-muted">Zatím ticho – první vzkaz se tu brzy objeví.</p>
          )}
        </Link>

        <div className="grid grid-cols-2 gap-3">
          {/* Surprise Box */}
          <Link href="/surprises" className="card flex min-h-[168px] flex-col p-4 transition-transform active:scale-[0.97]">
            <WidgetTitle icon={<GiftIcon size={18} />} label="Překvapení" />
            <div className="mt-auto">
              {surprises.length === 0 ? (
                <p className="text-sm text-muted">Zatím prázdno</p>
              ) : (
                <>
                  <p className="font-display text-[2.25rem] leading-none font-extrabold tabular-nums">{unlocked.length}</p>
                  <p className="mt-1 text-sm font-semibold">{unlocked.length === 1 ? "otevřené" : "otevřených"}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted tabular-nums">
                    <LockIcon size={12} />
                    {nextLocked ? `další ${formatDate(nextLocked.unlockDate).replace(/ \d{4}$/, "")}` : `${lockedCount} čeká`}
                  </p>
                </>
              )}
            </div>
          </Link>

          {/* Bucket List */}
          <Link href="/bucket-list" className="card flex min-h-[168px] flex-col p-4 transition-transform active:scale-[0.97]">
            <WidgetTitle icon={<StarIcon size={18} />} label="Naše přání" />
            <div className="mt-auto">
              {bucket.length === 0 ? (
                <p className="text-sm text-muted">Zatím prázdno</p>
              ) : (
                <>
                  <p className="font-display text-[2.25rem] leading-none font-extrabold tabular-nums">
                    {done}
                    <span className="text-xl text-muted">/{bucket.length}</span>
                  </p>
                  <p className="mt-1 text-sm font-semibold">splněno</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-petal">
                    <div className="h-full rounded-full bg-rose" style={{ width: `${(done / bucket.length) * 100}%` }} />
                  </div>
                </>
              )}
            </div>
          </Link>
        </div>

        {nextWish && (
          <Link href="/bucket-list" className="card flex items-center gap-3 p-4 transition-transform active:scale-[0.98]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-petal text-rose">
              <StarIcon size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-muted">Další na seznamu</span>
              <span className="block truncate text-[0.9375rem] font-semibold">{nextWish.title}</span>
            </span>
            <ChevronRightIcon size={18} className="text-muted" />
          </Link>
        )}
      </section>
    </main>
  );
}
