import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { NoteCard } from "@/components/world/NoteCard";
import { EmptyState } from "@/components/world/EmptyState";
import { getPublicNotes } from "@/lib/data/public";

export const metadata: Metadata = { title: "Little Notes" };

export default async function NotesPage() {
  const notes = await getPublicNotes();
  return (
    <main>
      <PageHeader eyebrow="Little Notes" title="Malé vzkazy" description="Pár slov, která se nevešla do obyčejného dne." />
      {notes.length === 0 ? (
        <EmptyState title="Zatím ticho" text="Brzy se tu objeví první vzkaz." />
      ) : (
        <ul className="space-y-4">
          {notes.map((note, i) => (
            <li key={note.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
              <NoteCard note={note} tone={i % 3 === 0 ? "blush" : "card"} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
