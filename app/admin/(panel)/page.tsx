import type { Metadata } from "next";
import Link from "next/link";
import { getAdminOverview } from "@/lib/data/admin";
import { getSettings } from "@/lib/data/settings";
import { saveSettings } from "@/lib/actions/admin";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { AdminSection } from "@/components/admin/AdminSection";
import { TextArea, TextField } from "@/components/admin/Field";

export const metadata: Metadata = { title: "Administrace" };

export default async function AdminHomePage() {
  const [overview, settings] = await Promise.all([getAdminOverview(), getSettings()]);

  const stats = [
    { label: "Nová rande", value: overview.newPlans, href: "/admin/plans?status=new", highlight: overview.newPlans > 0 },
    { label: "Vzkazy", value: overview.notes, href: "/admin/notes" },
    { label: "Překvapení", value: overview.surprises, href: "/admin/surprises" },
    { label: "Přání splněno", value: `${overview.bucketDone}/${overview.bucket}`, href: "/admin/bucket-list" },
  ];

  return (
    <main>
      <div className="mb-10 grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`rounded-[1.25rem] border p-4 transition-colors ${
              s.highlight ? "border-rose bg-petal/50" : "border-line bg-card hover:border-rose"
            }`}
          >
            <p className="text-3xl font-medium tabular-nums">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      <AdminSection title="Úvodní obrazovka a počítadlo" description="Změny se v aplikaci projeví okamžitě.">
        <ActionForm action={saveSettings} className="card space-y-5 p-5">
          <TextArea
            label="Osobní vzkaz na úvodní obrazovce"
            name="welcomeMessage"
            defaultValue={settings.welcomeMessage}
            required
            maxLength={1200}
            rows={5}
          />
          <TextField
            label="Datum začátku vztahu"
            name="startDate"
            type="date"
            defaultValue={settings.startDate}
            required
            hint="Z tohoto data se počítají dny, celé kalendářní měsíce i osa společných měsíců."
          />
          <SubmitButton className="w-full sm:w-auto">Uložit změny</SubmitButton>
        </ActionForm>
      </AdminSection>
    </main>
  );
}
