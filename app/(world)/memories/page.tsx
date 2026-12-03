import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { EmptyState } from "@/components/world/EmptyState";
import { Byline } from "@/components/world/Avatar";
import { DeleteButton } from "@/components/world/DeleteButton";
import { MemoryForm } from "@/components/world/MemoryForm";
import { deleteMemory } from "@/lib/actions/world";
import { getCurrentUser } from "@/lib/auth";
import { getMemories } from "@/lib/data/public";
import { todayISO } from "@/lib/dates";
import { formatDateLong } from "@/lib/format";
import { ADMIN_PERSON } from "@/lib/people";

export const metadata: Metadata = { title: "Vzpomínky" };

export default async function MemoriesPage() {
  const [me, memories] = await Promise.all([getCurrentUser(), getMemories()]);

  return (
    <main>
      <PageHeader eyebrow="Vzpomínky" title="Naše fotečky" description="Společné chvilky, na které nechceme zapomenout." />
      <MemoryForm today={todayISO()} />

      <div className="mt-6">
        {memories.length === 0 ? (
          <EmptyState title="Zatím žádné vzpomínky" text="Přidej první společnou fotku." />
        ) : (
          <ul className="space-y-4">
            {memories.map((m) => (
              <li key={m.id} className="card overflow-hidden">
                {m.hasPhoto && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/photos/${m.id}`} alt={m.title} loading="lazy" className="max-h-[70vh] w-full bg-surface object-cover" />
                )}
                <div className="p-5">
                  {m.memoryDate && <p className="text-sm font-semibold text-rose-ink tabular-nums">{formatDateLong(m.memoryDate)}</p>}
                  <h2 className="mt-0.5 text-[1.375rem] leading-tight">{m.title}</h2>
                  {m.body && <p className="mt-2 text-[0.9375rem] leading-relaxed whitespace-pre-line">{m.body}</p>}
                  <div className="mt-3 flex items-center justify-between">
                    <Byline person={m.author} />
                    {(m.author === me || me === ADMIN_PERSON) && <DeleteButton action={deleteMemory} id={m.id} confirm="Smazat vzpomínku i s fotkou?" />}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
