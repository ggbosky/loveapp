"use server";

import { isDatabaseConfigured, NO_DATABASE_MESSAGE, sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { notifyPerson } from "@/lib/notify";
import { ADMIN_PERSON, otherPerson, past, personName } from "@/lib/people";
import { datePlanSchema, firstError, type DatePlanInput } from "@/lib/validation";

export type SubmitPlanResult = { ok: true } | { ok: false; error: string };

/** Veřejná akce: uloží vysněné rande. Nic z uložených dat zpět nevrací. */
export async function submitDatePlan(input: DatePlanInput & { website?: string }): Promise<SubmitPlanResult> {
  // Honeypot – skryté pole, které vyplní jen roboti.
  if (input.website) return { ok: true };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Nejsi přihlášený(á) – otevři aplikaci znovu." };

  const parsed = datePlanSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const p = parsed.data;

  try {
    const [{ recent }] = await sql<{ recent: number }>`
      SELECT count(*)::int AS recent FROM date_plans WHERE created_at > now() - interval '10 minutes'`;
    if (recent >= 5) return { ok: false, error: "Teď toho bylo trochu moc najednou. Zkus to prosím za pár minut." };

    await sql`
      INSERT INTO date_plans (
        author, atmosphere, activities, when_mode, preferred_day, exact_date, time_of_day,
        outfit, surprise_pref, ambience, distance, food, avoid,
        q_joy, q_dream, q_perfect_day, q_wish
      ) VALUES (
        ${user}, ${p.atmosphere}, ${p.activities}, ${p.whenMode}, ${p.preferredDay}, ${p.exactDate}::date, ${p.timeOfDay},
        ${p.outfit}, ${p.surprisePref}, ${p.ambience}, ${p.distance}, ${p.food}, ${p.avoid},
        ${p.qJoy}, ${p.qDream}, ${p.qPerfectDay}, ${p.qWish}
      )`;
    await notifyPerson(otherPerson(user), `${personName(user)} ${past(user, "naplánoval")} rande!`, "Přibyl nový návrh rande.", otherPerson(user) === ADMIN_PERSON ? "/admin/plans" : "/dashboard");
    return { ok: true };
  } catch (error) {
    console.error("[planner] Uložení selhalo:", error);
    if (!isDatabaseConfigured()) return { ok: false, error: NO_DATABASE_MESSAGE };
    return { ok: false, error: "Rande se nepodařilo uložit. Zkus to prosím znovu za chvilku." };
  }
}
