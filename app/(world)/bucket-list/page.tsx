import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { EmptyState } from "@/components/world/EmptyState";
import { CheckIcon } from "@/components/Icons";
import { getBucketItems } from "@/lib/data/public";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Our Bucket List" };

export default async function BucketListPage() {
  const items = await getBucketItems();
  const open = items.filter((i) => !i.isDone);
  const done = items.filter((i) => i.isDone);
  const pct = items.length ? Math.round((done.length / items.length) * 100) : 0;

  return (
    <main>
      <PageHeader eyebrow="Our Bucket List" title="Naše společná přání" description="Místa, zážitky a maličkosti, které chceme zažít spolu." />

      {items.length === 0 ? (
        <EmptyState title="Seznam je zatím prázdný" text="První přání se sem brzy zapíše." />
      ) : (
        <>
          <div className="card mb-6 p-5">
            <div className="flex items-baseline justify-between">
              <p className="font-serif text-2xl">
                <span className="font-sans font-medium tabular-nums">{done.length}</span>
                <span className="text-muted"> z </span>
                <span className="font-sans font-medium tabular-nums">{items.length}</span>
                <span className="text-muted italic"> splněno</span>
              </p>
              <span className="text-sm text-muted tabular-nums">{pct} %</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface">
              <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {open.length > 0 && (
            <ul className="card divide-y divide-line px-5">
              {open.map((item) => (
                <li key={item.id} className="flex gap-3.5 py-4">
                  <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full border border-gold/70" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[0.9375rem] font-medium">{item.title}</p>
                    {item.description && <p className="mt-0.5 text-sm text-muted">{item.description}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {done.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 text-xl">Už jsme zažili</h2>
              <ul className="space-y-2">
                {done.map((item) => (
                  <li key={item.id} className="flex gap-3.5 rounded-2xl bg-surface/70 px-5 py-4">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-burgundy text-gold">
                      <CheckIcon size={12} strokeWidth={2.4} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.9375rem] text-ink/80 line-through decoration-gold/60">{item.title}</p>
                      {item.doneAt && <p className="mt-0.5 text-xs text-muted tabular-nums">{formatDate(item.doneAt)}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </main>
  );
}
