"use server";

import { sql } from "@/lib/db";
import { notifyAdmin } from "@/lib/notify";
import { datePlanSchema, firstError, type DatePlanInput } from "@/lib/validation";

export type SubmitPlanResult = { ok: true } | { ok: false; error: string };

/** Veřejná akce: uloží vysněné rande. Nic z uložených dat zpět nevrací. */
export async function submitDatePlan(input: DatePlanInput & { website?: string }): Promise<SubmitPlanResult> {
  // Honeypot – skryté pole, které vyplní jen roboti.
  if (input.website) return { ok: true };

  const parsed = datePlanSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const p = parsed.data;

  try {
    const [{ recent }] = await sql<{ recent: number }>`
      SELECT count(*)::int AS recent FROM date_plans WHERE created_at > now() - interval '10 minutes'`;
    if (recent >= 5) return { ok: false, error: "Teď toho bylo trochu moc najednou. Zkus to prosím za pár minut." };

    await sql`
      INSERT INTO date_plans (
        atmosphere, activities, when_mode, preferred_day, exact_date, time_of_day,
        outfit, surprise_pref, ambience, distance, food, avoid,
        q_joy, q_dream, q_perfect_day, q_wish
      ) VALUES (
        ${p.atmosphere}, ${p.activities}, ${p.whenMode}, ${p.preferredDay}, ${p.exactDate}::date, ${p.timeOfDay},
        ${p.outfit}, ${p.surprisePref}, ${p.ambience}, ${p.distance}, ${p.food}, ${p.avoid},
        ${p.qJoy}, ${p.qDream}, ${p.qPerfectDay}, ${p.qWish}
      )`;
    await notifyAdmin("Nové rande!", "Přibyl nový návrh rande. Otevři administraci.");
    return { ok: true };
  } catch (error) {
    console.error("[planner] Uložení selhalo:", error);
    return { ok: false, error: "Rande se nepodařilo uložit. Zkus to prosím znovu za chvilku." };
  }
}
