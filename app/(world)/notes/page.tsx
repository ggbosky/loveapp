import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { EmptyState } from "@/components/world/EmptyState";
import { Byline } from "@/components/world/Avatar";
import { DeleteButton } from "@/components/world/DeleteButton";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { addNote, deleteNote } from "@/lib/actions/world";
import { getCurrentUser } from "@/lib/auth";
import { getPublicNotes } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { ADMIN_PERSON, PEOPLE, otherPerson } from "@/lib/people";

export const metadata: Metadata = { title: "Vzkazy" };

export default async function NotesPage() {
  const [user, notes] = await Promise.all([getCurrentUser(), getPublicNotes()]);
  const me = user ?? "verca";
  const to = PEOPLE[otherPerson(me)];

  return (
    <main>
      <PageHeader eyebrow="Little Notes" title="Vzkazy" description="Malá slova jen pro nás dva. Nikdo jiný je neuvidí." />

      <ActionForm action={addNote} resetOnSuccess className="card mb-6 p-4">
        <label className="block">
          <span className="sr-only">Vzkaz pro {to.accusative}</span>
          <textarea
            name="body"
            required
            maxLength={1000}
            rows={3}
            placeholder={`Napiš něco hezkého pro ${to.accusative}…`}
            className="w-full resize-none bg-transparent px-1 py-1 font-display text-[1.125rem] leading-snug font-semibold outline-none placeholder:font-normal placeholder:text-[#b39aa2]"
          />
        </label>
        <div className="mt-2 flex justify-end">
          <SubmitButton pendingLabel="Posílám…" className="min-h-11 px-5 py-2 text-[0.9375rem]">
            Poslat
          </SubmitButton>
        </div>
      </ActionForm>

      {notes.length === 0 ? (
        <EmptyState title="Zatím ticho" text="Napiš první vzkaz." />
      ) : (
        <ul className="space-y-3">
          {notes.map((note, i) => (
            <li
              key={note.id}
              className={`card animate-rise p-5 ${note.author === me ? "ml-6" : "mr-6"}`}
              style={{ animationDelay: `${Math.min(i, 6) * 50}ms` }}
            >
              <p className="font-display text-[1.1875rem] leading-snug font-semibold whitespace-pre-line">{note.body}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Byline person={note.author} date={formatDate(note.createdAt)} />
                {(note.author === me || me === ADMIN_PERSON) && <DeleteButton action={deleteNote} id={note.id} confirm="Smazat vzkaz?" />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
