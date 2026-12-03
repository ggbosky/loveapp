import "server-only";
import { sql, isDatabaseConfigured } from "@/lib/db";
import type { BucketItem, PublicNote, PublicSurprise } from "./types";

/*
 * Veřejná data. Tyto dotazy záměrně vybírají jen veřejné sloupce:
 *  - vzkazy jen publikované,
 *  - u překvapení se obsah vrací jen tehdy, když je odemčené,
 *  - odpovědi z Date Planneru se zde nikdy nečtou.
 */

async function safe<T>(label: string, fallback: T, load: () => Promise<T>): Promise<T> {
  if (!isDatabaseConfigured()) return fallback;
  try {
    return await load();
  } catch (error) {
    console.error(`[public:${label}]`, error);
    return fallback;
  }
}

export function getPublicNotes(limit = 100): Promise<PublicNote[]> {
  return safe("notes", [], () =>
    sql<PublicNote>`
      SELECT id, body, signature, is_pinned AS "isPinned",
             to_char(created_at AT TIME ZONE 'Europe/Prague', 'YYYY-MM-DD') AS "createdAt"
      FROM notes
      WHERE is_published
      ORDER BY is_pinned DESC, created_at DESC
      LIMIT ${limit}`,
  );
}

export function getPublicSurprises(): Promise<PublicSurprise[]> {
  return safe("surprises", [], () =>
    sql<PublicSurprise>`
      WITH s AS (
        SELECT *, (manually_unlocked
                   OR (unlock_date IS NOT NULL AND unlock_date <= (now() AT TIME ZONE 'Europe/Prague')::date)
                  ) AS unlocked
        FROM surprises
      )
      SELECT id, title, hint,
             unlock_date::text AS "unlockDate",
             unlocked AS "isUnlocked",
             CASE WHEN unlocked THEN content ELSE NULL END AS content
      FROM s
      ORDER BY unlocked DESC, unlock_date ASC NULLS LAST, created_at DESC`,
  );
}

export function getBucketItems(): Promise<BucketItem[]> {
  return safe("bucket", [], () =>
    sql<BucketItem>`
      SELECT id, title, description, is_done AS "isDone", done_at::text AS "doneAt"
      FROM bucket_items
      ORDER BY is_done ASC, done_at DESC NULLS LAST, created_at ASC`,
  );
}
