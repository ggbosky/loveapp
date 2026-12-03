import type { Metadata } from "next";
import { getAdminNotes } from "@/lib/data/admin";
import { deleteNote, saveNote } from "@/lib/actions/admin";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { AdminSection } from "@/components/admin/AdminSection";
import { Checkbox, TextArea, TextField } from "@/components/admin/Field";
import { formatDate } from "@/lib/format";
import type { AdminNote } from "@/lib/data/types";
import { Byline } from "@/components/world/Avatar";

export const metadata: Metadata = { title: "Little Notes" };

function NoteFields({ note }: { note?: AdminNote }) {
  return (
    <>
      {note && <input type="hidden" name="id" value={note.id} />}
      <TextArea label="Text vzkazu" name="body" defaultValue={note?.body} required maxLength={1000} rows={3} />
      <TextField label="Podpis (volitelné)" name="signature" defaultValue={note?.signature} maxLength={60} placeholder="Tvůj…" />
      <div className="flex flex-wrap gap-x-6">
        <Checkbox label="Zveřejnit" name="isPublished" defaultChecked={note ? note.isPublished : true} />
        <Checkbox label="Připnout nahoru" name="isPinned" defaultChecked={note?.isPinned} />
      </div>
    </>
  );
}

export default async function AdminNotesPage() {
  const notes = await getAdminNotes();
  return (
    <main>
      <AdminSection title="Nový vzkaz">
        <ActionForm action={saveNote} resetOnSuccess className="card space-y-4 p-5">
          <NoteFields />
          <SubmitButton>Přidat vzkaz</SubmitButton>
        </ActionForm>
      </AdminSection>

      <AdminSection title="Little Notes" description={`${notes.length} vzkazů celkem`}>
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Byline person={note.author} date={formatDate(note.createdAt)} />
                {!note.isPublished && <span className="rounded-full bg-surface px-2 py-0.5 font-semibold">Skrytý</span>}
                {note.isPinned && <span className="rounded-full bg-petal px-2 py-0.5 font-semibold text-rose-ink">Připnutý</span>}
              </div>
              <p className="mt-2 font-display font-semibold text-xl leading-snug whitespace-pre-line">{note.body}</p>
              {note.signature && <p className="mt-1 text-sm text-rose-ink">— {note.signature}</p>}

              <details className="group mt-3">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold text-rose-ink">
                  Upravit
                </summary>
                <ActionForm action={saveNote} className="mt-2 space-y-4">
                  <NoteFields note={note} />
                  <SubmitButton>Uložit</SubmitButton>
                </ActionForm>
              </details>
              <ActionForm action={deleteNote} confirmMessage="Opravdu smazat tento vzkaz?" quiet className="mt-1">
                <input type="hidden" name="id" value={note.id} />
                <SubmitButton variant="danger" pendingLabel="Mažu…" className="min-h-11 px-4 py-2 text-sm">
                  Smazat
                </SubmitButton>
              </ActionForm>
            </li>
          ))}
        </ul>
      </AdminSection>
    </main>
  );
}
