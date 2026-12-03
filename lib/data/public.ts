import "server-only";
import { sql, isDatabaseConfigured } from "@/lib/db";
import type { Person } from "@/lib/people";
import type { BucketItem, ComfortMessage, HeartEntry, Meetup, Memory, PublicNote } from "./types";

/*
 * Data pro přihlášené (Kája i Verča). Stránky, které je používají, nejdřív volají requireUser().
 *  - odpovědi z Date Planneru se zde nečtou (jen v administraci).
 */

async function safe<T>(label: string, fallback: T, load: () => Promise<T>): Promise<T> {
  if (!isDatabaseConfigured()) return fallback;
  try {
    return await load();
  } catch (error) {
    console.error(`[data:${label}]`, error);
    return fallback;
  }
}

const PRAGUE_DATE = "YYYY-MM-DD";

export function getPublicNotes(limit = 200): Promise<PublicNote[]> {
  return safe("notes", [], () =>
    sql<PublicNote>`
      SELECT id, author, body, signature, is_pinned AS "isPinned",
             to_char(created_at AT TIME ZONE 'Europe/Prague', ${PRAGUE_DATE}) AS "createdAt"
      FROM notes
      WHERE is_published
      ORDER BY is_pinned DESC, created_at DESC
      LIMIT ${limit}`,
  );
}

export function getBucketItems(): Promise<BucketItem[]> {
  return safe("bucket", [], () =>
    sql<BucketItem>`
      SELECT id, author, title, description, is_done AS "isDone", done_at::text AS "doneAt", done_by AS "doneBy"
      FROM bucket_items
      ORDER BY is_done ASC, done_at DESC NULLS LAST, created_at ASC`,
  );
}

export function getHeartEntries(limit = 100): Promise<HeartEntry[]> {
  return safe("heart", [], () =>
    sql<HeartEntry>`
      SELECT id, author, mood, body, reply, reply_author AS "replyAuthor",
             to_char(created_at AT TIME ZONE 'Europe/Prague', 'YYYY-MM-DD HH24:MI') AS "createdAt"
      FROM heart_entries
      ORDER BY created_at DESC
      LIMIT ${limit}`,
  );
}

/** Povzbuzení, která napsal `author` (ten druhý je dostane, když mu není dobře). */
export function getComfortMessages(author: Person): Promise<ComfortMessage[]> {
  return safe("comfort", [], () =>
    sql<ComfortMessage>`
      SELECT id, author, body, to_char(created_at AT TIME ZONE 'Europe/Prague', ${PRAGUE_DATE}) AS "createdAt"
      FROM comfort_messages WHERE author = ${author} ORDER BY created_at DESC`,
  );
}

export function countComfortMessages(author: Person): Promise<number> {
  return safe("comfort-count", 0, async () => {
    const [row] = await sql<{ n: number }>`SELECT count(*)::int AS n FROM comfort_messages WHERE author = ${author}`;
    return row.n;
  });
}

export function getMemories(limit = 200): Promise<Memory[]> {
  return safe("memories", [], () =>
    sql<Memory>`
      SELECT id, author, title, body, memory_date::text AS "memoryDate", (photo IS NOT NULL) AS "hasPhoto",
             to_char(created_at AT TIME ZONE 'Europe/Prague', ${PRAGUE_DATE}) AS "createdAt"
      FROM memories
      ORDER BY memory_date DESC NULLS LAST, created_at DESC
      LIMIT ${limit}`,
  );
}

export function getMeetups(): Promise<Meetup[]> {
  return safe("meetups", [], () =>
    sql<Meetup>`
      SELECT id, author, start_date::text AS "startDate", end_date::text AS "endDate", place, note
      FROM meetups ORDER BY start_date ASC`,
  );
}
