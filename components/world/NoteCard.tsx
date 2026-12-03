import type { PublicNote } from "@/lib/data/types";
import { formatDate } from "@/lib/format";
import { MiniHeart } from "@/components/Heart";

export function NoteCard({ note }: { note: PublicNote; tone?: "card" | "petal" }) {
  return (
    <figure className="card p-5">
      <blockquote className="font-display text-[1.25rem] leading-snug font-semibold whitespace-pre-line">{note.body}</blockquote>
      <figcaption className="mt-4 flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-1.5 font-semibold text-rose-ink">
          <MiniHeart size={13} className="text-heart" />
          {note.signature ?? ""}
        </span>
        <span className="text-muted tabular-nums">{formatDate(note.createdAt)}</span>
      </figcaption>
    </figure>
  );
}
