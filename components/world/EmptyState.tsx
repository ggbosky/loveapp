import { MiniHeart } from "@/components/Heart";

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="card px-6 py-10 text-center">
      <MiniHeart size={28} className="mx-auto text-petal" />
      <p className="mt-3 font-display text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted">{text}</p>
    </div>
  );
}
