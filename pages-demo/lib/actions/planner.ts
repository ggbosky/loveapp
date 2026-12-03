import { datePlanSchema, firstError, type DatePlanInput } from "@/lib/validation";

export type SubmitPlanResult = { ok: true } | { ok: false; error: string };

/** Statická ukázka: plán se jen ověří a uloží do prohlížeče (žádný server). */
export async function submitDatePlan(input: DatePlanInput & { website?: string }): Promise<SubmitPlanResult> {
  const parsed = datePlanSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  try {
    const saved = JSON.parse(window.localStorage.getItem("olw-demo-plans") ?? "[]");
    saved.push({ ...parsed.data, createdAt: new Date().toISOString() });
    window.localStorage.setItem("olw-demo-plans", JSON.stringify(saved));
  } catch {
    /* ignorujeme */
  }
  await new Promise((r) => setTimeout(r, 400));
  return { ok: true };
}
