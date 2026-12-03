import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { EmptyState } from "@/components/world/EmptyState";
import { SurpriseCard } from "@/components/world/SurpriseCard";
import { getPublicSurprises } from "@/lib/data/public";

export const metadata: Metadata = { title: "Surprise Box" };

export default async function SurprisesPage() {
  const surprises = await getPublicSurprises();
  return (
    <main>
      <PageHeader
        eyebrow="Surprise Box"
        title="Krabička překvapení"
        description="Některá překvapení jsou připravená hned, jiná si na svůj den ještě počkají."
      />
      {surprises.length === 0 ? (
        <EmptyState title="Krabička je zatím prázdná" text="Ale to se brzy změní." />
      ) : (
        <ul className="space-y-3">
          {surprises.map((s, i) => (
            <li key={s.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}>
              <SurpriseCard surprise={s} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
