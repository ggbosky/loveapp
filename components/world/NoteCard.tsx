import type { PublicNote } from "@/lib/data/types";
import { formatDate } from "@/lib/format";

export function NoteCard({ note, tone = "card" }: { note: PublicNote; tone?: "card" | "blush" }) {
  return (
    <figure
      className={`rounded-[1.5rem] border px-6 pt-6 pb-5 ${
        tone === "blush" ? "border-blush bg-blush/55" : "border-line bg-card shadow-[var(--shadow-soft)]"
      }`}
    >
      <span aria-hidden className="block font-serif text-4xl leading-[0.5] text-gold">
        “
      </span>
      <blockquote className="mt-2 font-serif text-[1.375rem] leading-snug text-ink italic whitespace-pre-line">
        {note.body}
      </blockquote>
      <figcaption className="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
        <span className="font-semibold text-burgundy">{note.signature ? `— ${note.signature}` : ""}</span>
        <span className="tabular-nums">{formatDate(note.createdAt)}</span>
      </figcaption>
    </figure>
  );
}
