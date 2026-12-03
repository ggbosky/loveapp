export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-line bg-card/60 px-6 py-8 text-center">
      <p className="font-serif text-xl text-ink">{title}</p>
      <p className="mt-1.5 text-sm text-muted">{text}</p>
    </div>
  );
}
