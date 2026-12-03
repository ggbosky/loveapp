import type { Metadata } from "next";
import Link from "next/link";
import { getDatePlans } from "@/lib/data/admin";
import { deletePlan, updatePlan } from "@/lib/actions/admin";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { TextArea } from "@/components/admin/Field";
import { QUESTIONS } from "@/lib/planner-options";
import { formatDate, formatDateTime } from "@/lib/format";
import type { DatePlan, PlanStatus } from "@/lib/data/types";
import { Byline } from "@/components/world/Avatar";

export const metadata: Metadata = { title: "Návrhy rande" };

const STATUS: Record<PlanStatus, { label: string; tone: string }> = {
  new: { label: "Nové", tone: "bg-white text-rose-ink" },
  planned: { label: "Naplánováno", tone: "bg-rose text-white" },
  done: { label: "Proběhlo", tone: "bg-petal text-rose-ink" },
  archived: { label: "Archiv", tone: "bg-surface text-muted" },
};

const FILTERS: { value?: PlanStatus; label: string }[] = [
  { label: "Vše" },
  { value: "new", label: "Nové" },
  { value: "planned", label: "Naplánováno" },
  { value: "done", label: "Proběhlo" },
  { value: "archived", label: "Archiv" },
];

function when(plan: DatePlan) {
  if (plan.whenMode === "open") return "Nechává to na nás";
  const base = plan.whenMode === "date" ? formatDate(plan.exactDate) : plan.preferredDay ?? "Kterýkoli den";
  return plan.timeOfDay ? `${base} · ${plan.timeOfDay}` : base;
}

function Detail({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="py-2.5">
      <dt className="text-xs font-semibold text-muted">{label}</dt>
      <dd className="mt-0.5 text-[0.9375rem] whitespace-pre-line">{value}</dd>
    </div>
  );
}

export default async function AdminPlansPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: raw } = await searchParams;
  const status = raw && raw in STATUS ? (raw as PlanStatus) : undefined;
  const plans = await getDatePlans(status);

  return (
    <main>
      <h1 className="text-[1.75rem] leading-tight">Návrhy z Date Planneru</h1>
      <p className="mt-1 text-sm text-muted">Soukromé odpovědi – vidíš je jen ty v administraci.</p>

      <div className="mt-4 mb-6 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const active = f.value === status;
          return (
            <Link
              key={f.label}
              href={f.value ? `/admin/plans?status=${f.value}` : "/admin/plans"}
              className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm ${
                active ? "border-rose bg-petal/60 font-semibold" : "border-line bg-card"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      {plans.length === 0 ? (
        <p className="rounded-[1.25rem] border border-dashed border-line px-5 py-8 text-center text-sm text-muted">
          Zatím tu nic není.
        </p>
      ) : (
        <ul className="space-y-3">
          {plans.map((plan) => (
            <li key={plan.id}>
              <details className="card group overflow-hidden" open={plan.status === "new"}>
                <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${STATUS[plan.status].tone}`}>
                        {STATUS[plan.status].label}
                      </span>
                      <span className="text-muted tabular-nums">{formatDateTime(plan.createdAt)}</span>
                    </div>
                    <Byline person={plan.author} className="mt-2" />
                    <p className="mt-2 font-display font-semibold text-[1.375rem] leading-tight">{plan.atmosphere}</p>
                    <p className="mt-1 text-sm text-muted">{plan.activities.join(" · ")}</p>
                    <p className="mt-1 text-sm font-semibold text-rose-ink tabular-nums">{when(plan)}</p>
                  </div>
                  <span className="mt-1 text-sm text-muted transition-transform group-open:rotate-180" aria-hidden>
                    ▾
                  </span>
                </summary>

                <div className="border-t border-line px-5 pb-5">
                  <dl className="divide-y divide-line">
                    <Detail label="Oblečení" value={plan.outfit} />
                    <Detail label="Překvapení" value={plan.surprisePref} />
                    <Detail label="Prostředí" value={plan.ambience} />
                    <Detail label="Vzdálenost" value={plan.distance} />
                    <Detail label="Jídlo" value={plan.food} />
                    <Detail label="Rozhodně nechce" value={plan.avoid} />
                    {QUESTIONS.map((q) => (
                      <Detail key={q.key} label={q.label} value={plan[q.key]} />
                    ))}
                  </dl>

                  <ActionForm action={updatePlan} className="mt-4 space-y-4 rounded-2xl bg-surface/60 p-4">
                    <input type="hidden" name="id" value={plan.id} />
                    <label className="block">
                      <span className="label">Stav</span>
                      <select name="status" defaultValue={plan.status} className="field">
                        {Object.entries(STATUS).map(([value, s]) => (
                          <option key={value} value={value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <TextArea
                      label="Moje poznámka (rezervace, nápady…)"
                      name="adminNote"
                      defaultValue={plan.adminNote}
                      maxLength={2000}
                      rows={2}
                    />
                    <SubmitButton>Uložit</SubmitButton>
                  </ActionForm>

                  <ActionForm action={deletePlan} confirmMessage="Opravdu smazat tento návrh?" quiet className="mt-2">
                    <input type="hidden" name="id" value={plan.id} />
                    <SubmitButton variant="danger" pendingLabel="Mažu…" className="min-h-11 px-4 py-2 text-sm">
                      Smazat návrh
                    </SubmitButton>
                  </ActionForm>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
