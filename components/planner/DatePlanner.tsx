"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { submitDatePlan } from "@/lib/actions/planner";
import {
  ACTIVITIES, AMBIENCES, ATMOSPHERES, DAYS, DETAILS_PREFILL, DISTANCES, FOOD_SUGGESTIONS, OUTFITS,
  QUESTIONS, SURPRISE_PREFS, TIMES, WHEN_MODES, type QuestionKey,
} from "@/lib/planner-options";
import { formatDate } from "@/lib/format";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon, SparkleIcon } from "@/components/Icons";
import { Heart } from "@/components/Heart";
import { Chip, ChoiceGroup, OptionCard } from "./Choices";

type WhenMode = "day" | "date" | "open" | "";

type PlanState = {
  atmosphere: string;
  activities: string[];
  whenMode: WhenMode;
  preferredDay: string;
  exactDate: string;
  timeOfDay: string;
  outfit: string;
  surprisePref: string;
  ambience: string;
  distance: string;
  food: string;
  avoid: string;
} & Record<QuestionKey, string>;

const EMPTY: PlanState = {
  atmosphere: "",
  activities: [],
  whenMode: "",
  preferredDay: "",
  exactDate: "",
  timeOfDay: "",
  outfit: "",
  surprisePref: "",
  ambience: "",
  distance: "",
  food: "",
  avoid: "",
  qJoy: "",
  qDream: "",
  qPerfectDay: "",
  qWish: "",
};

const STEPS = [
  { eyebrow: "The atmosphere", title: "Jakou náladu by mělo mít naše rande?", hint: "Vyber jednu možnost." },
  { eyebrow: "What should we do?", title: "Na co máš chuť?", hint: "Klidně vyber víc možností." },
  { eyebrow: "When?", title: "Kdy se ti to hodí?", hint: "Stačí orientačně." },
  { eyebrow: "Little details", title: "Pár drobností", hint: "Vše je dobrovolné – můžeš předvyplnit nebo přeskočit." },
  { eyebrow: "One more thing", title: "Ještě něco navíc", hint: "Volitelné otázky. Odpověz jen na to, na co chceš." },
  { eyebrow: "Our date is ready", title: "Naše rande je připravené", hint: "Zkontroluj shrnutí a ulož ho." },
] as const;

const DRAFT_KEY = "olw-planner-draft";

export function DatePlanner({ today }: { today: string }) {
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState<PlanState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const [hydrated, setHydrated] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  // Rozpracovaný plán přežije i zavření aplikace (jen v tomto zařízení).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as { step?: number; plan?: Partial<PlanState> };
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPlan({ ...EMPTY, ...draft.plan });
        setStep(Math.min(Math.max(draft.step ?? 0, 0), STEPS.length - 1));
      }
    } catch {
      /* poškozený nebo nedostupný koncept ignorujeme */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || saved) return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, plan }));
    } catch {
      /* ignorujeme */
    }
  }, [step, plan, hydrated, saved]);

  const update = <K extends keyof PlanState>(key: K, value: PlanState[K]) => setPlan((p) => ({ ...p, [key]: value }));

  const canContinue =
    step === 0 ? !!plan.atmosphere
    : step === 1 ? plan.activities.length > 0
    : step === 2 ? !!plan.whenMode && (plan.whenMode !== "date" || !!plan.exactDate)
    : true;

  function goTo(next: number) {
    setError(null);
    setStep(next);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start" }));
  }

  function toggleActivity(activity: string) {
    update(
      "activities",
      plan.activities.includes(activity) ? plan.activities.filter((a) => a !== activity) : [...plan.activities, activity],
    );
  }

  function prefillDetails() {
    const preset = DETAILS_PREFILL[plan.atmosphere] ?? DETAILS_PREFILL["Překvapení"];
    setPlan((p) => ({
      ...p,
      outfit: p.outfit || preset.outfit,
      surprisePref: p.surprisePref || preset.surprisePref,
      ambience: p.ambience || preset.ambience,
      distance: p.distance || preset.distance,
    }));
  }

  function addFood(item: string) {
    const parts = plan.food.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.includes(item)) update("food", parts.filter((p) => p !== item).join(", "));
    else update("food", [...parts, item].join(", "));
  }

  function save() {
    if (!plan.whenMode) return;
    setError(null);
    startTransition(async () => {
      const result = await submitDatePlan({ ...plan, whenMode: plan.whenMode as "day" | "date" | "open", website: honeypot.current?.value });
      if (result.ok) {
        setSaved(true);
        try {
          window.localStorage.removeItem(DRAFT_KEY);
        } catch {
          /* ignorujeme */
        }
      } else {
        setError(result.error);
      }
    });
  }

  function restart() {
    setPlan(EMPTY);
    setSaved(false);
    goTo(0);
  }

  if (saved) return <SavedScreen onRestart={restart} />;

  const meta = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const optionalStep = step === 3 || step === 4;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <div ref={topRef} className="scroll-mt-0" />
      <header className="sticky top-0 z-20 bg-white/90 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            aria-label="Zavřít plánovač"
            className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-muted hover:text-ink"
          >
            <CloseIcon size={20} />
          </Link>
          <p className="text-sm font-medium text-muted tabular-nums" aria-live="polite">
            Krok {step + 1} z {STEPS.length}
          </p>
          <span className="w-11" />
        </div>
        <ol className="mt-2 grid grid-cols-6 gap-1.5" aria-label="Postup">
          {STEPS.map((s, i) => (
            <li key={s.eyebrow} className="h-1 overflow-hidden rounded-full bg-line/80">
              <span
                className={`block h-full rounded-full bg-rose transition-all duration-500 ${i <= step ? "w-full" : "w-0"}`}
              />
              <span className="sr-only">
                {s.eyebrow}
                {i < step ? " – hotovo" : i === step ? " – aktuální krok" : ""}
              </span>
            </li>
          ))}
        </ol>
      </header>

      <main key={step} className="flex-1 animate-rise px-5 pt-5 pb-8">
        <p className="eyebrow">{meta.eyebrow}</p>
        <h1 className="mt-2 text-[2.125rem] leading-[1.1]">{meta.title}</h1>
        <p className="mt-2 text-[0.9375rem] text-muted">{meta.hint}</p>

        <div className="mt-7">
          {step === 0 && (
            <div role="radiogroup" aria-label="Atmosféra" className="space-y-2.5">
              {ATMOSPHERES.map((a) => (
                <OptionCard
                  key={a.value}
                  title={a.value}
                  hint={a.hint}
                  selected={plan.atmosphere === a.value}
                  onSelect={() => update("atmosphere", a.value)}
                />
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Aktivity">
              {ACTIVITIES.map((a) => (
                <Chip key={a} label={a} selected={plan.activities.includes(a)} onToggle={() => toggleActivity(a)} />
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-7">
              <div role="radiogroup" aria-label="Kdy" className="space-y-2.5">
                {WHEN_MODES.map((m) => (
                  <OptionCard
                    key={m.value}
                    title={m.label}
                    selected={plan.whenMode === m.value}
                    onSelect={() => update("whenMode", m.value)}
                  />
                ))}
              </div>

              {plan.whenMode === "day" && (
                <ChoiceGroup legend="Který den?" options={DAYS} value={plan.preferredDay} onChange={(v) => update("preferredDay", v)} />
              )}

              {plan.whenMode === "date" && (
                <div>
                  <label htmlFor="exactDate" className="label">
                    Vyber datum
                  </label>
                  <input
                    id="exactDate"
                    type="date"
                    min={today}
                    value={plan.exactDate}
                    onChange={(e) => update("exactDate", e.target.value)}
                    className="field tabular-nums"
                  />
                </div>
              )}

              {(plan.whenMode === "day" || plan.whenMode === "date") && (
                <ChoiceGroup legend="Orientační čas" options={TIMES} value={plan.timeOfDay} onChange={(v) => update("timeOfDay", v)} />
              )}

              {plan.whenMode === "open" && (
                <p className="rounded-2xl bg-surface px-5 py-4 text-[0.9375rem] text-muted">
                  Dobře – termín najdeme spolu, až to oběma sedne.
                </p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-7">
              <button type="button" onClick={prefillDetails} className="btn btn-secondary w-full">
                <SparkleIcon size={18} className="text-rose-ink" />
                Předvyplnit podle nálady
              </button>
              <ChoiceGroup legend="Oblečení" options={OUTFITS} value={plan.outfit} onChange={(v) => update("outfit", v)} />
              <ChoiceGroup legend="Překvapení, nebo vědět dopředu?" options={SURPRISE_PREFS} value={plan.surprisePref} onChange={(v) => update("surprisePref", v)} />
              <ChoiceGroup legend="Prostředí" options={AMBIENCES} value={plan.ambience} onChange={(v) => update("ambience", v)} />
              <ChoiceGroup legend="Jak daleko můžeme vyrazit?" options={DISTANCES} value={plan.distance} onChange={(v) => update("distance", v)} />
              <div>
                <label htmlFor="food" className="label">
                  Co si dát k jídlu?
                </label>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  {FOOD_SUGGESTIONS.map((f) => (
                    <Chip key={f} label={f} selected={plan.food.split(",").map((s) => s.trim()).includes(f)} onToggle={() => addFood(f)} />
                  ))}
                </div>
                <input
                  id="food"
                  value={plan.food}
                  maxLength={300}
                  onChange={(e) => update("food", e.target.value)}
                  placeholder="Nebo napiš vlastní chuť…"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="avoid" className="label">
                  Co rozhodně nechci
                </label>
                <textarea
                  id="avoid"
                  rows={3}
                  maxLength={500}
                  value={plan.avoid}
                  onChange={(e) => update("avoid", e.target.value)}
                  placeholder="Třeba výšky, horory, plné restaurace…"
                  className="field resize-none"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-7">
              {QUESTIONS.map((q) => (
                <div key={q.key}>
                  <label htmlFor={q.key} className="label">
                    {q.label}
                  </label>
                  {q.starters.length > 0 && (
                    <div className="mb-2.5 flex flex-wrap gap-2">
                      {q.starters.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => update(q.key, plan[q.key] ? `${plan[q.key]}, ${s.toLowerCase()}` : s)}
                          className="min-h-11 rounded-full border border-dashed border-rose/70 px-3.5 py-2 text-sm text-muted hover:border-rose hover:text-ink"
                        >
                          + {s}
                        </button>
                      ))}
                    </div>
                  )}
                  <textarea
                    id={q.key}
                    rows={3}
                    maxLength={1000}
                    value={plan[q.key]}
                    onChange={(e) => update(q.key, e.target.value)}
                    placeholder={q.placeholder}
                    className="field resize-none"
                  />
                </div>
              ))}
            </div>
          )}

          {step === 5 && <Summary plan={plan} onEdit={goTo} />}
        </div>

        {/* Honeypot proti robotům – skryté pro lidi i čtečky. */}
        <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

        {error && (
          <p role="alert" className="mt-6 rounded-2xl border border-rose/30 bg-petal/50 px-4 py-3 text-sm text-rose-ink">
            {error}
          </p>
        )}
      </main>

      <footer className="sticky bottom-0 z-20 border-t border-line/70 bg-white/90 px-5 pt-3 backdrop-blur-xl pb-safe">
        {optionalStep && (
          <button type="button" onClick={() => goTo(step + 1)} className="btn btn-ghost mb-1 w-full min-h-11 py-2 text-sm">
            Tenhle krok přeskočit
          </button>
        )}
        <div className="flex gap-3">
          {step > 0 && (
            <button type="button" onClick={() => goTo(step - 1)} className="btn btn-secondary px-4" aria-label="Zpět">
              <ArrowLeftIcon size={20} />
            </button>
          )}
          {isLast ? (
            <button type="button" onClick={save} disabled={pending} className="btn btn-primary flex-1">
              {pending ? "Ukládám…" : "Uložit naše rande"}
            </button>
          ) : (
            <button type="button" onClick={() => goTo(step + 1)} disabled={!canContinue} className="btn btn-primary flex-1">
              Pokračovat
              <ArrowRightIcon size={18} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

function whenText(plan: PlanState) {
  if (plan.whenMode === "open") return "Nechám to na nás";
  const base = plan.whenMode === "date" ? formatDate(plan.exactDate) : plan.preferredDay || "Preferovaný den – kterýkoli";
  return plan.timeOfDay ? `${base} · ${plan.timeOfDay}` : base;
}

function Summary({ plan, onEdit }: { plan: PlanState; onEdit: (step: number) => void }) {
  const details = [
    ["Oblečení", plan.outfit],
    ["Překvapení", plan.surprisePref],
    ["Prostředí", plan.ambience],
    ["Vzdálenost", plan.distance],
    ["Jídlo", plan.food],
    ["Rozhodně ne", plan.avoid],
  ].filter(([, v]) => v);
  const answers = QUESTIONS.map((q) => [q.label, plan[q.key]] as const).filter(([, v]) => v);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-[1.625rem] bg-gradient-to-br from-[#FF5F7E] to-rose px-6 py-6 text-white shadow-[var(--shadow-lift)]">
        <span aria-hidden className="absolute -right-10 -bottom-12 h-40 w-40 rounded-full bg-white/10" />
        <p className="eyebrow !text-white/85">Naše rande</p>
        <p className="mt-1 font-display text-[1.75rem] leading-tight font-extrabold">{plan.atmosphere}</p>
        <p className="mt-2 text-[0.9375rem] text-white/80">{plan.activities.join(" · ")}</p>
        <p className="mt-4 inline-flex rounded-full bg-white/20 px-3 py-1 text-sm font-semibold tabular-nums">{whenText(plan)}</p>
      </div>

      <SummaryBlock title="Nálada" onEdit={() => onEdit(0)}>
        <Row label="Atmosféra" value={plan.atmosphere} />
      </SummaryBlock>

      <SummaryBlock title="Program" onEdit={() => onEdit(1)}>
        <Row label="Aktivity" value={plan.activities.join(", ")} />
      </SummaryBlock>

      <SummaryBlock title="Kdy" onEdit={() => onEdit(2)}>
        <Row label="Termín" value={whenText(plan)} />
      </SummaryBlock>

      <SummaryBlock title="Drobnosti" onEdit={() => onEdit(3)}>
        {details.length ? details.map(([l, v]) => <Row key={l} label={l} value={v} />) : <Empty />}
      </SummaryBlock>

      <SummaryBlock title="Ještě něco navíc" onEdit={() => onEdit(4)}>
        {answers.length ? answers.map(([l, v]) => <Row key={l} label={l} value={v} stacked />) : <Empty />}
      </SummaryBlock>
    </div>
  );
}

function SummaryBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="card px-5 pt-4 pb-2">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">{title}</h2>
        <button type="button" onClick={onEdit} className="-mr-2 min-h-11 rounded-full px-3 text-sm font-semibold text-rose-ink">
          Upravit
        </button>
      </div>
      <dl className="mt-1 divide-y divide-line">{children}</dl>
    </section>
  );
}

function Row({ label, value, stacked = false }: { label: string; value: string; stacked?: boolean }) {
  return (
    <div className={`py-3 text-[0.9375rem] ${stacked ? "" : "flex gap-4"}`}>
      <dt className={`text-muted ${stacked ? "text-sm" : "w-28 shrink-0"}`}>{label}</dt>
      <dd className={`min-w-0 whitespace-pre-line ${stacked ? "mt-1" : ""}`}>{value}</dd>
    </div>
  );
}

const Empty = () => <div className="py-3 text-sm text-muted">Přeskočeno – nechám to na tobě.</div>;

function SavedScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-6 text-center pt-safe pb-safe">
      <Heart size={96} />
      <p className="eyebrow mt-2 animate-rise">Saved with love</p>
      <h1 className="mt-3 animate-rise text-[2.375rem] leading-tight [animation-delay:120ms]">Rande je uložené</h1>
      <p className="mt-3 max-w-xs animate-rise text-[0.9375rem] leading-relaxed text-muted [animation-delay:200ms]">
        Teď už je to na mně. Brzy se dozvíš víc – nebo taky ne, pokud sis přála překvapení.
      </p>
      <div className="mt-10 flex w-full animate-rise flex-col gap-2 [animation-delay:300ms]">
        <Link href="/dashboard" className="btn btn-primary w-full">
          Zpět do našeho světa
        </Link>
        <button type="button" onClick={onRestart} className="btn btn-ghost w-full">
          Naplánovat další rande
        </button>
      </div>
    </main>
  );
}
