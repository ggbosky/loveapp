import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { EmptyState } from "@/components/world/EmptyState";
import { Byline } from "@/components/world/Avatar";
import { DeleteButton } from "@/components/world/DeleteButton";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { HeartGlyph } from "@/components/Heart";
import { addMeetup, deleteMeetup } from "@/lib/actions/world";
import { getCurrentUser } from "@/lib/auth";
import { getMeetups } from "@/lib/data/public";
import { diffInDays, parseISODate, todayISO } from "@/lib/dates";
import { dny, formatDate, formatDateLong } from "@/lib/format";
import { ADMIN_PERSON } from "@/lib/people";
import type { Meetup } from "@/lib/data/types";

export const metadata: Metadata = { title: "Setkání" };

const range = (m: Meetup) => (m.endDate && m.endDate !== m.startDate ? `${formatDate(m.startDate)} – ${formatDate(m.endDate)}` : formatDateLong(m.startDate));

export default async function TogetherPage() {
  const [me, meetups] = await Promise.all([getCurrentUser(), getMeetups()]);
  const today = todayISO();
  const t = parseISODate(today)!;
  const isPast = (m: Meetup) => (m.endDate ?? m.startDate) < today;
  const upcoming = meetups.filter((m) => !isPast(m));
  const pastMeetups = meetups.filter(isPast).reverse();
  const next = upcoming[0];
  const days = next ? diffInDays(t, parseISODate(next.startDate)!) : null;
  const together = next && days !== null && days <= 0;

  return (
    <main>
      <PageHeader eyebrow="Setkání" title="Do dalšího viděníčka" description="Každý den odloučení je o den blíž k tomu dalšímu objetí." />

      {next && days !== null ? (
        <section className="relative overflow-hidden rounded-[1.625rem] bg-gradient-to-br from-[#FF5F7E] to-rose px-6 pt-6 pb-6 text-center text-white shadow-[var(--shadow-lift)]">
          <span aria-hidden className="absolute -top-12 -left-10 h-40 w-40 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -right-12 -bottom-14 h-44 w-44 rounded-full bg-white/10" />
          {together ? (
            <>
              <HeartGlyph size={64} className="relative mx-auto animate-breathe" />
              <p className="relative mt-3 font-display text-[2rem] leading-tight font-extrabold">Jsme spolu!</p>
            </>
          ) : (
            <>
              <p className="relative font-display text-[0.9375rem] font-bold text-white/85">Uvidíme se za</p>
              <p className="relative font-display leading-none">
                <span className="text-[5rem] font-extrabold tabular-nums">{days}</span>
                <span className="ml-2 text-3xl font-bold">{dny(days)}</span>
              </p>
            </>
          )}
          <p className="relative mt-3 text-[1rem] font-semibold tabular-nums">{range(next)}</p>
          {next.place && <p className="relative mt-0.5 text-[0.9375rem] text-white/85">{next.place}</p>}
        </section>
      ) : (
        <EmptyState title="Kdy se zase uvidíme?" text="Přidejte termín dalšího setkání a začne odpočet." />
      )}

      <details className="card mt-5 p-5" open={!next}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center font-display text-[1.125rem] font-bold">Přidat setkání</summary>
        <ActionForm action={addMeetup} resetOnSuccess className="mt-3 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="label">Od</span>
              <input name="startDate" type="date" required min={today} className="field tabular-nums" />
            </label>
            <label className="block">
              <span className="label">Do (volitelné)</span>
              <input name="endDate" type="date" min={today} className="field tabular-nums" />
            </label>
          </div>
          <label className="block">
            <span className="label">Kde</span>
            <input name="place" maxLength={120} placeholder="U tebe, u mě, někde napůl cesty…" className="field" />
          </label>
          <label className="block">
            <span className="label">Poznámka</span>
            <textarea name="note" maxLength={1000} rows={2} placeholder="Co spolu chceme dělat…" className="field resize-y" />
          </label>
          <SubmitButton className="w-full">Přidat</SubmitButton>
        </ActionForm>
      </details>

      {upcoming.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 px-1 text-[1.375rem]">Plánovaná setkání</h2>
          <ul className="space-y-3">
            {upcoming.map((m) => {
              const d = diffInDays(t, parseISODate(m.startDate)!);
              return (
                <li key={m.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-[1.125rem] font-bold tabular-nums">{range(m)}</p>
                      {m.place && <p className="text-[0.9375rem] text-muted">{m.place}</p>}
                    </div>
                    <span className="shrink-0 rounded-full bg-petal px-3 py-1 text-sm font-bold text-rose-ink tabular-nums">
                      {d <= 0 ? "teď" : `za ${d} ${dny(d)}`}
                    </span>
                  </div>
                  {m.note && <p className="mt-2 text-[0.9375rem] whitespace-pre-line">{m.note}</p>}
                  <div className="mt-2 flex items-center justify-between">
                    <Byline person={m.author} className="!text-xs" />
                    {(m.author === me || me === ADMIN_PERSON) && <DeleteButton action={deleteMeetup} id={m.id} confirm="Smazat setkání?" />}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {pastMeetups.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-1 px-1 text-[1.375rem]">Už jsme se viděli</h2>
          <p className="mb-3 px-1 text-sm text-muted tabular-nums">Celkem {pastMeetups.length}×</p>
          <ul className="card divide-y divide-line px-5">
            {pastMeetups.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold tabular-nums">{range(m)}</p>
                  {m.place && <p className="text-sm text-muted">{m.place}</p>}
                </div>
                {(m.author === me || me === ADMIN_PERSON) && <DeleteButton action={deleteMeetup} id={m.id} label="×" confirm="Smazat setkání?" />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
