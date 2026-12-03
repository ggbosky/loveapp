import type { Metadata } from "next";
import Link from "next/link";
import { TogetherSection } from "@/components/world/TogetherSection";
import { PlanDateButton } from "@/components/world/PlanDateButton";
import { ChevronRightIcon, HeartOutlineIcon, NoteIcon, PhotoIcon, PlaneIcon, SettingsIcon, StarIcon } from "@/components/Icons";
import { Byline } from "@/components/world/Avatar";
import { getCurrentUser } from "@/lib/auth";
import { ADMIN_PERSON, PEOPLE, otherPerson } from "@/lib/people";
import { MiniHeart } from "@/components/Heart";
import { getSettings } from "@/lib/data/settings";
import { getBucketItems, getHeartEntries, getMemories, getMeetups, getPublicNotes } from "@/lib/data/public";
import { diffInDays, parseISODate, todayISO } from "@/lib/dates";
import { dny, formatDate, formatDateLong } from "@/lib/format";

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
  const [me, settings, notes, meetups, bucket, heart, memories] = await Promise.all([
    getCurrentUser(),
    getSettings(),
    getPublicNotes(1),
    getMeetups(),
    getBucketItems(),
    getHeartEntries(1),
    getMemories(1),
  ]);
  const user = me ?? "verca";
  const lastHeart = heart[0];
  const memory = memories[0];

  const today = todayISO();
  const nextMeetup = meetups.find((m) => (m.endDate ?? m.startDate) >= today);
  const daysToMeetup = nextMeetup ? diffInDays(parseISODate(today)!, parseISODate(nextMeetup.startDate)!) : null;
  const done = bucket.filter((b) => b.isDone).length;
  const nextWish = bucket.find((b) => !b.isDone);
  const note = notes[0];

  return (
    <main className="animate-fade">
      <header className="flex items-end justify-between pt-5 pb-4">
        <div>
          <p className="eyebrow">Ahoj, {PEOPLE[user].vocative}</p>
          <h1 className="text-[2.125rem] leading-tight">Náš svět</h1>
        </div>
        <div className="flex gap-2">
          {user === ADMIN_PERSON && (
            <Link href="/admin" aria-label="Administrace" className="grid h-11 w-11 place-items-center rounded-full bg-white text-muted shadow-[var(--shadow-soft)]">
              <SettingsIcon size={20} />
            </Link>
          )}
          <Link href="/" aria-label="Zpět na úvod" className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-[var(--shadow-soft)]">
            <MiniHeart size={20} className="text-heart" />
          </Link>
        </div>
      </header>

      <TogetherSection startDate={settings.startDate} serverToday={today}>
        <Link href="/together" className="card mt-4 flex items-center gap-4 p-5 transition-transform active:scale-[0.98]">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-petal text-rose">
            <PlaneIcon size={28} strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            {nextMeetup && daysToMeetup !== null ? (
              <>
                <span className="block font-display text-[1.375rem] leading-tight font-extrabold">
                  {daysToMeetup <= 0 ? "Jsme spolu!" : <>Uvidíme se za <span className="tabular-nums">{daysToMeetup}</span> {dny(daysToMeetup)}</>}
                </span>
                <span className="mt-0.5 block truncate text-sm text-muted tabular-nums">
                  {formatDateLong(nextMeetup.startDate)}
                  {nextMeetup.place ? ` · ${nextMeetup.place}` : ""}
                </span>
              </>
            ) : (
              <>
                <span className="block font-display text-[1.1875rem] leading-tight font-extrabold">Kdy se zase uvidíme?</span>
                <span className="mt-0.5 block text-sm text-muted">Přidej další setkání a začne odpočet</span>
              </>
            )}
          </span>
          <ChevronRightIcon size={18} className="text-muted" />
        </Link>
        <PlanDateButton />
      </TogetherSection>

      <section className="mt-8 space-y-3" aria-label="Náš malý svět">
        {/* Vzpomínky */}
        <Link href="/memories" className="card block overflow-hidden transition-transform active:scale-[0.98]">
          {memory?.hasPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/photos/${memory.id}`} alt={memory.title} className="h-48 w-full bg-surface object-cover" />
          )}
          <div className="p-5">
            <div className="flex items-center justify-between">
              <WidgetTitle icon={<PhotoIcon size={18} />} label="Vzpomínky" />
              <ChevronRightIcon size={18} className="text-muted" />
            </div>
            {memory ? (
              <>
                <p className="mt-2 font-display text-[1.25rem] leading-tight font-bold">{memory.title}</p>
                <p className="mt-1 text-sm text-muted tabular-nums">
                  {memory.memoryDate ? formatDateLong(memory.memoryDate) : ""}
                </p>
              </>
            ) : (
              <p className="mt-2 text-[0.9375rem] text-muted">Přidejte první společnou fotečku.</p>
            )}
          </div>
        </Link>

        {/* Srdíčko */}
        <Link href="/heart" className="card flex items-center gap-4 p-5 transition-transform active:scale-[0.98]">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-petal text-rose">
            <HeartOutlineIcon size={26} strokeWidth={1.9} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[1.0625rem] font-bold">Srdíčko</span>
            <span className="block truncate text-sm text-muted">
              {lastHeart && lastHeart.author !== user && !lastHeart.reply
                ? `${PEOPLE[lastHeart.author].name} ti něco svěřil${lastHeart.author === "verca" ? "a" : ""} – odpověz`
                : `Vylij si srdíčko, nebo pošli ${PEOPLE[otherPerson(user)].dative} prosbu o objetí`}
            </span>
          </span>
          {lastHeart && lastHeart.author !== user && !lastHeart.reply && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose" aria-hidden />}
          <ChevronRightIcon size={18} className="text-muted" />
        </Link>

        {/* Little Notes */}
        <Link href="/notes" className="card block p-5 transition-transform active:scale-[0.98]">
          <div className="flex items-center justify-between">
            <WidgetTitle icon={<NoteIcon size={18} />} label="Vzkazy" />
            <ChevronRightIcon size={18} className="text-muted" />
          </div>
          {note ? (
            <>
              <p className="mt-3 font-display text-[1.25rem] leading-snug font-semibold whitespace-pre-line">{note.body}</p>
              <Byline person={note.author} date={formatDate(note.createdAt)} className="mt-3" />
            </>
          ) : (
            <p className="mt-3 text-[0.9375rem] text-muted">Zatím ticho – první vzkaz se tu brzy objeví.</p>
          )}
        </Link>

        {/* Bucket List */}
          <Link href="/bucket-list" className="card flex flex-col p-5 transition-transform active:scale-[0.98]">
            <WidgetTitle icon={<StarIcon size={18} />} label="Naše přání" />
            <div className="mt-3">
              {bucket.length === 0 ? (
                <p className="text-[0.9375rem] text-muted">Co chceme spolu zažít? Přidejte první přání.</p>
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
