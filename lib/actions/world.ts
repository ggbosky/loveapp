"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { isDatabaseConfigured, NO_DATABASE_MESSAGE, sql } from "@/lib/db";
import { notifyPerson } from "@/lib/notify";
import { ADMIN_PERSON, otherPerson, past, personName, type Person } from "@/lib/people";
import {
  bucketItemSchema, comfortSchema, firstError, heartEntrySchema, heartReplySchema, idSchema,
  MAX_PHOTO_BYTES, meetupSchema, memorySchema, PHOTO_TYPES, userNoteSchema,
} from "@/lib/validation";
import { failure, success, type ActionState } from "./state";

/* Akce pro oba přihlášené. Každá si nejdřív ověří, kdo je přihlášený. */

const fields = (formData: FormData) => Object.fromEntries(formData.entries());

async function run(label: string, action: (user: Person) => Promise<ActionState>): Promise<ActionState> {
  const user = await requireUser();
  try {
    return await action(user);
  } catch (error) {
    console.error(`[world:${label}]`, error);
    if (!isDatabaseConfigured()) return failure(NO_DATABASE_MESSAGE);
    return failure("Něco se nepovedlo. Zkus to prosím znovu.");
  }
}

function getId(formData: FormData): number | null {
  const parsed = idSchema.safeParse(formData.get("id"));
  return parsed.success ? parsed.data : null;
}

/** Smazat smí autor (a Kája jako správce). */
const canDelete = (user: Person) => user === ADMIN_PERSON;

function refresh(path: string) {
  revalidatePath(path);
  revalidatePath("/dashboard");
}

/* --- Vzkazy --- */

export async function addNote(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("note", async (user) => {
    const parsed = userNoteSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    await sql`INSERT INTO notes (author, body) VALUES (${user}, ${parsed.data.body})`;
    refresh("/notes");
    await notifyPerson(otherPerson(user), `${personName(user)} ti ${past(user, "napsal")} vzkaz`, "Mrkni do Vzkazů.", "/notes");
    return success("Vzkaz odeslán.");
  });
}

export async function deleteNote(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("note-delete", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM notes WHERE id = ${id} AND (author = ${user} OR ${canDelete(user)})`;
    refresh("/notes");
    return success("Smazáno.");
  });
}

/* --- Srdíčko --- */

export async function addHeartEntry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("heart", async (user) => {
    const parsed = heartEntrySchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    await sql`INSERT INTO heart_entries (author, mood, body) VALUES (${user}, ${parsed.data.mood}, ${parsed.data.body})`;
    refresh("/heart");
    await notifyPerson(otherPerson(user), `${personName(user)} si ${past(user, "vylil")} srdíčko`, "Přečti si to a obejmi.", "/heart");
    return success("Uloženo. Díky, že se svěřuješ.");
  });
}

export async function replyHeartEntry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("heart-reply", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    const parsed = heartReplySchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    const rows = await sql<{ author: Person }>`
      UPDATE heart_entries SET reply = ${parsed.data.reply}, reply_author = ${user}, replied_at = now()
      WHERE id = ${id} AND author <> ${user}
      RETURNING author`;
    if (!rows[0]) return failure("Odpovědět můžeš jen na srdíčko toho druhého.");
    refresh("/heart");
    await notifyPerson(rows[0].author, `${personName(user)} ti ${past(user, "odpověděl")}`, "Na tvoje srdíčko přišla odpověď.", "/heart");
    return success("Odpověď odeslána.");
  });
}

export async function deleteHeartEntry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("heart-delete", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM heart_entries WHERE id = ${id} AND author = ${user}`;
    refresh("/heart");
    return success("Smazáno.");
  });
}

/* --- Povzbuzení na horší dny --- */

export async function addComfort(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("comfort", async (user) => {
    const parsed = comfortSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    await sql`INSERT INTO comfort_messages (author, body) VALUES (${user}, ${parsed.data.body})`;
    refresh("/heart");
    return success("Povzbuzení uloženo – objeví se, až bude potřeba.");
  });
}

export async function deleteComfort(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("comfort-delete", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM comfort_messages WHERE id = ${id} AND author = ${user}`;
    refresh("/heart");
    return success("Smazáno.");
  });
}

export type HugResult = { ok: true; message: string | null; from: Person } | { ok: false; error: string };

/** "Potřebuju obejmout": náhodné povzbuzení od toho druhého + upozornění na jeho telefon. */
export async function needHug(): Promise<HugResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Nejsi přihlášený(á)." };
  const from = otherPerson(user);
  try {
    const [row] = await sql<{ body: string }>`
      SELECT body FROM comfort_messages WHERE author = ${from} ORDER BY random() LIMIT 1`;
    await notifyPerson(from, `${personName(user)} potřebuje obejmout`, "Ozvi se, prosím. Teď hned.", "/heart");
    return { ok: true, message: row?.body ?? null, from };
  } catch (error) {
    console.error("[world:hug]", error);
    return { ok: false, error: "Teď se to nepovedlo, ale objetí platí i tak." };
  }
}

/* --- Vzpomínky a fotky --- */

export async function addMemory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("memory", async (user) => {
    const parsed = memorySchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));

    let photoHex: string | null = null;
    let photoType: string | null = null;
    const photo = formData.get("photo");
    if (photo instanceof File && photo.size > 0) {
      if (!(PHOTO_TYPES as readonly string[]).includes(photo.type)) return failure("Fotka musí být JPEG, PNG nebo WebP.");
      if (photo.size > MAX_PHOTO_BYTES) return failure("Fotka je moc velká.");
      photoHex = Buffer.from(await photo.arrayBuffer()).toString("hex");
      photoType = photo.type;
    }

    const m = parsed.data;
    await sql`
      INSERT INTO memories (author, title, body, memory_date, photo, photo_type)
      VALUES (${user}, ${m.title}, ${m.body}, ${m.memoryDate}::date,
              CASE WHEN ${photoHex}::text IS NULL THEN NULL ELSE decode(${photoHex}::text, 'hex') END, ${photoType})`;
    refresh("/memories");
    await notifyPerson(otherPerson(user), `${personName(user)} ${past(user, "přidal")} vzpomínku`, "Podívej se do Vzpomínek.", "/memories");
    return success("Vzpomínka uložena.");
  });
}

export async function deleteMemory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("memory-delete", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM memories WHERE id = ${id} AND (author = ${user} OR ${canDelete(user)})`;
    refresh("/memories");
    return success("Smazáno.");
  });
}

/* --- Naše přání --- */

export async function addWish(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("wish", async (user) => {
    const parsed = bucketItemSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    await sql`INSERT INTO bucket_items (author, title, description)
              VALUES (${user}, ${parsed.data.title}, ${parsed.data.description})`;
    refresh("/bucket-list");
    await notifyPerson(otherPerson(user), `${personName(user)} ${past(user, "přidal")} přání`, parsed.data.title.slice(0, 80), "/bucket-list");
    return success("Přání přidáno.");
  });
}

export async function toggleWish(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("wish-toggle", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    const done = formData.get("done") === "true";
    await sql`UPDATE bucket_items SET is_done = ${done},
              done_at = CASE WHEN ${done} THEN (now() AT TIME ZONE 'Europe/Prague')::date ELSE NULL END,
              done_by = CASE WHEN ${done} THEN ${user} ELSE NULL END
              WHERE id = ${id}`;
    refresh("/bucket-list");
    return success(done ? "Splněno!" : "Vráceno mezi přání.");
  });
}

export async function deleteWish(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("wish-delete", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM bucket_items WHERE id = ${id} AND (author = ${user} OR ${canDelete(user)})`;
    refresh("/bucket-list");
    return success("Smazáno.");
  });
}

/* --- Setkání (vztah na dálku) --- */

export async function addMeetup(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("meetup", async (user) => {
    const parsed = meetupSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    const m = parsed.data;
    await sql`INSERT INTO meetups (author, start_date, end_date, place, note)
              VALUES (${user}, ${m.startDate}::date, ${m.endDate}::date, ${m.place}, ${m.note})`;
    refresh("/together");
    await notifyPerson(otherPerson(user), `${personName(user)} ${past(user, "přidal")} naše další setkání`, "Mrkni, kdy se uvidíte.", "/together");
    return success("Setkání přidáno. Už aby to bylo!");
  });
}

export async function deleteMeetup(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return run("meetup-delete", async (user) => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM meetups WHERE id = ${id} AND (author = ${user} OR ${canDelete(user)})`;
    refresh("/together");
    return success("Smazáno.");
  });
}
