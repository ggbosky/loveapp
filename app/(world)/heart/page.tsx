import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { EmptyState } from "@/components/world/EmptyState";
import { Byline } from "@/components/world/Avatar";
import { DeleteButton } from "@/components/world/DeleteButton";
import { HugButton } from "@/components/world/HugButton";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { addComfort, addHeartEntry, deleteComfort, deleteHeartEntry, replyHeartEntry } from "@/lib/actions/world";
import { getCurrentUser } from "@/lib/auth";
import { countComfortMessages, getComfortMessages, getHeartEntries } from "@/lib/data/public";
import { formatDateTime } from "@/lib/format";
import { MOODS } from "@/lib/validation";
import { PEOPLE, otherPerson } from "@/lib/people";

export const metadata: Metadata = { title: "Srdíčko" };

export default async function HeartPage() {
  const me = (await getCurrentUser()) ?? "verca";
  const other = otherPerson(me);
  const [entries, myComforts, forMe] = await Promise.all([
    getHeartEntries(),
    getComfortMessages(me),
    countComfortMessages(other),
  ]);

  return (
    <main>
      <PageHeader eyebrow="Srdíčko" title="Vylij si srdíčko" description={`Co tě trápí i co tě těší. ${PEOPLE[other].name} si to přečte a ozve se.`} />

      <HugButton other={other} />
      {forMe > 0 && (
        <p className="mt-2 px-2 text-center text-xs text-muted">
          {PEOPLE[other].name} pro tebe připravil{other === "verca" ? "a" : ""} {forMe} povzbuzení.
        </p>
      )}

      <ActionForm action={addHeartEntry} resetOnSuccess className="card mt-6 p-4">
        <fieldset>
          <legend className="label px-1">Jak se cítíš?</legend>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((mood) => (
              <label
                key={mood}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-surface px-4 text-[0.9375rem] font-semibold transition-colors has-[:checked]:bg-rose has-[:checked]:text-white"
              >
                <input type="radio" name="mood" value={mood} className="sr-only" />
                {mood}
              </label>
            ))}
          </div>
        </fieldset>
        <textarea
          name="body"
          required
          maxLength={4000}
          rows={4}
          placeholder="Piš, jak to cítíš…"
          className="field mt-3 resize-y"
        />
        <div className="mt-3 flex justify-end">
          <SubmitButton pendingLabel="Ukládám…" className="min-h-11 px-5 py-2 text-[0.9375rem]">
            Uložit
          </SubmitButton>
        </div>
      </ActionForm>

      <section className="mt-8">
        <h2 className="mb-3 px-1 text-[1.375rem]">Co jsme si svěřili</h2>
        {entries.length === 0 ? (
          <EmptyState title="Zatím nic" text="Tady se objeví všechno, co si sem napíšete." />
        ) : (
          <ul className="space-y-3">
            {entries.map((e) => (
              <li key={e.id} className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <Byline person={e.author} date={formatDateTime(e.createdAt)} />
                  {e.mood && <span className="rounded-full bg-petal px-2.5 py-0.5 text-xs font-bold text-rose-ink">{e.mood}</span>}
                </div>
                <p className="mt-3 text-[1rem] leading-relaxed whitespace-pre-line">{e.body}</p>

                {e.reply && e.replyAuthor ? (
                  <div className="mt-4 rounded-2xl bg-surface p-4">
                    <Byline person={e.replyAuthor} />
                    <p className="mt-2 text-[0.9375rem] leading-relaxed whitespace-pre-line">{e.reply}</p>
                  </div>
                ) : e.author !== me ? (
                  <ActionForm action={replyHeartEntry} resetOnSuccess className="mt-4">
                    <input type="hidden" name="id" value={e.id} />
                    <textarea name="reply" required maxLength={2000} rows={2} placeholder="Odpověz s láskou…" className="field resize-y" />
                    <div className="mt-2 flex justify-end">
                      <SubmitButton pendingLabel="Posílám…" className="min-h-11 px-5 py-2 text-[0.9375rem]">
                        Odpovědět
                      </SubmitButton>
                    </div>
                  </ActionForm>
                ) : null}

                {e.author === me && (
                  <div className="mt-1 flex justify-end">
                    <DeleteButton action={deleteHeartEntry} id={e.id} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="card mt-8 p-5">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-display text-[1.125rem] font-bold">
          Povzbuzení pro {PEOPLE[other].accusative} na horší dny
          <span className="text-sm font-semibold text-muted tabular-nums">{myComforts.length}</span>
        </summary>
        <p className="mt-1 text-sm text-muted">
          Napiš je předem. Když {PEOPLE[other].name} klepne na „Potřebuju obejmout“, ukáže se jedno z nich.
        </p>
        <ActionForm action={addComfort} resetOnSuccess className="mt-4">
          <textarea name="body" required maxLength={1000} rows={3} placeholder="Třeba: Jsi silnější, než si myslíš…" className="field resize-y" />
          <div className="mt-2 flex justify-end">
            <SubmitButton className="min-h-11 px-5 py-2 text-[0.9375rem]">Přidat</SubmitButton>
          </div>
        </ActionForm>
        {myComforts.length > 0 && (
          <ul className="mt-4 divide-y divide-line">
            {myComforts.map((c) => (
              <li key={c.id} className="flex items-start gap-2 py-3">
                <p className="flex-1 pt-2 text-[0.9375rem] whitespace-pre-line">{c.body}</p>
                <DeleteButton action={deleteComfort} id={c.id} />
              </li>
            ))}
          </ul>
        )}
      </details>
    </main>
  );
}
