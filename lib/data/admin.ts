import "server-only";
import { sql } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import type { AdminNote, AdminSurprise, BucketItem, DatePlan, PlanStatus } from "./types";

/* Všechny funkce zde nejdřív ověří administrátorskou session. */

export async function getAdminNotes(): Promise<AdminNote[]> {
  await requireAdmin();
  return sql<AdminNote>`
    SELECT id, author, body, signature, is_published AS "isPublished", is_pinned AS "isPinned",
           to_char(created_at AT TIME ZONE 'Europe/Prague', 'YYYY-MM-DD') AS "createdAt"
    FROM notes ORDER BY is_pinned DESC, created_at DESC`;
}

export async function getAdminSurprises(): Promise<AdminSurprise[]> {
  await requireAdmin();
  return sql<AdminSurprise>`
    SELECT id, title, hint, content, unlock_date::text AS "unlockDate",
           manually_unlocked AS "manuallyUnlocked",
           (manually_unlocked OR (unlock_date IS NOT NULL
             AND unlock_date <= (now() AT TIME ZONE 'Europe/Prague')::date)) AS "isUnlocked",
           to_char(created_at AT TIME ZONE 'Europe/Prague', 'YYYY-MM-DD') AS "createdAt"
    FROM surprises ORDER BY unlock_date ASC NULLS LAST, created_at DESC`;
}

export async function getAdminBucketItems(): Promise<BucketItem[]> {
  await requireAdmin();
  return sql<BucketItem>`
    SELECT id, author, title, description, is_done AS "isDone", done_at::text AS "doneAt", done_by AS "doneBy"
    FROM bucket_items ORDER BY is_done ASC, created_at ASC`;
}

export async function getDatePlans(status?: PlanStatus): Promise<DatePlan[]> {
  await requireAdmin();
  return sql<DatePlan>`
    SELECT id, author, atmosphere, activities, when_mode AS "whenMode", preferred_day AS "preferredDay",
           exact_date::text AS "exactDate", time_of_day AS "timeOfDay", outfit,
           surprise_pref AS "surprisePref", ambience, distance, food, avoid,
           q_joy AS "qJoy", q_dream AS "qDream", q_perfect_day AS "qPerfectDay", q_wish AS "qWish",
           status, admin_note AS "adminNote",
           to_char(created_at AT TIME ZONE 'Europe/Prague', 'YYYY-MM-DD HH24:MI') AS "createdAt"
    FROM date_plans
    WHERE (${status ?? null}::text IS NULL OR status = ${status ?? null}::text)
    ORDER BY created_at DESC`;
}

export async function getAdminOverview() {
  await requireAdmin();
  const [row] = await sql<{ newPlans: number; plans: number; notes: number; surprises: number; bucket: number; bucketDone: number }>`
    SELECT
      (SELECT count(*)::int FROM date_plans WHERE status = 'new') AS "newPlans",
      (SELECT count(*)::int FROM date_plans) AS plans,
      (SELECT count(*)::int FROM notes) AS notes,
      (SELECT count(*)::int FROM surprises) AS surprises,
      (SELECT count(*)::int FROM bucket_items) AS bucket,
      (SELECT count(*)::int FROM bucket_items WHERE is_done) AS "bucketDone"`;
  return row;
}
