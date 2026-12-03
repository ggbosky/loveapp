import type { Metadata } from "next";
import { getAdminSurprises } from "@/lib/data/admin";
import { deleteSurprise, saveSurprise, toggleSurpriseUnlock } from "@/lib/actions/admin";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { AdminSection } from "@/components/admin/AdminSection";
import { Checkbox, TextArea, TextField } from "@/components/admin/Field";
import { formatDate } from "@/lib/format";
import type { AdminSurprise } from "@/lib/data/types";

export const metadata: Metadata = { title: "Surprise Box" };

function SurpriseFields({ surprise }: { surprise?: AdminSurprise }) {
  return (
    <>
      {surprise && <input type="hidden" name="id" value={surprise.id} />}
      <TextField label="Název (vidí ho i zamčený)" name="title" defaultValue={surprise?.title} required maxLength={120} />
      <TextField
        label="Nápověda (volitelné, vidí ji i zamčenou)"
        name="hint"
        defaultValue={surprise?.hint}
        maxLength={200}
        placeholder="Otevři, až…"
      />
      <TextArea
        label="Obsah překvapení (skrytý do odemčení)"
        name="content"
        defaultValue={surprise?.content}
        required
        maxLength={3000}
        rows={4}
      />
      <TextField
        label="Odemknout dne (volitelné)"
        name="unlockDate"
        type="date"
        defaultValue={surprise?.unlockDate}
        hint="Bez data zůstane zamčené, dokud ho neodemkneš ručně."
      />
      <Checkbox label="Odemknout hned" name="manuallyUnlocked" defaultChecked={surprise?.manuallyUnlocked} />
    </>
  );
}

export default async function AdminSurprisesPage() {
  const surprises = await getAdminSurprises();
  return (
    <main>
      <AdminSection title="Nové překvapení" description="Obsah se ve veřejné části zobrazí až po odemčení (datem nebo ručně).">
        <ActionForm action={saveSurprise} resetOnSuccess className="card space-y-4 p-5">
          <SurpriseFields />
          <SubmitButton>Přidat překvapení</SubmitButton>
        </ActionForm>
      </AdminSection>

      <AdminSection title="Surprise Box" description={`${surprises.length} překvapení`}>
        <ul className="space-y-3">
          {surprises.map((s) => (
            <li key={s.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${s.isUnlocked ? "bg-rose text-white" : "bg-surface text-muted"}`}
                >
                  {s.isUnlocked ? "Odemčeno" : "Zamčeno"}
                </span>
                {s.unlockDate && <span className="text-muted tabular-nums">Datum odemčení: {formatDate(s.unlockDate)}</span>}
                {s.manuallyUnlocked && <span className="text-muted">· ručně odemčeno</span>}
              </div>
              <p className="mt-2 font-display font-semibold text-xl">{s.title}</p>
              {s.hint && <p className="mt-0.5 text-sm text-muted">{s.hint}</p>}
              <p className="mt-2 rounded-xl bg-surface/70 px-3.5 py-2.5 text-sm whitespace-pre-line">{s.content}</p>

              <div className="mt-3 flex flex-wrap gap-2">
                <ActionForm action={toggleSurpriseUnlock} quiet>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="unlock" value={String(!s.manuallyUnlocked)} />
                  <SubmitButton variant="secondary" className="min-h-11 px-4 py-2 text-sm">
                    {s.manuallyUnlocked ? "Zrušit ruční odemčení" : "Odemknout teď"}
                  </SubmitButton>
                </ActionForm>
                <ActionForm action={deleteSurprise} confirmMessage="Opravdu smazat toto překvapení?" quiet>
                  <input type="hidden" name="id" value={s.id} />
                  <SubmitButton variant="danger" pendingLabel="Mažu…" className="min-h-11 px-4 py-2 text-sm">
                    Smazat
                  </SubmitButton>
                </ActionForm>
              </div>

              <details className="mt-2">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold text-rose-ink">
                  Upravit
                </summary>
                <ActionForm action={saveSurprise} className="mt-2 space-y-4">
                  <SurpriseFields surprise={s} />
                  <SubmitButton>Uložit</SubmitButton>
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
      </AdminSection>
    </main>
  );
}
