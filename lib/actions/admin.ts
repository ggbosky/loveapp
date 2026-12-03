"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import {
  bucketItemSchema, firstError, idSchema, noteSchema, planUpdateSchema, settingsSchema, surpriseSchema,
} from "@/lib/validation";
import { failure, success, type ActionState } from "./state";

const fields = (formData: FormData) => Object.fromEntries(formData.entries());

/** Po změně obsahu znovu vykreslíme veřejnou část i administraci. */
function refresh() {
  revalidatePath("/", "layout");
}

async function guarded(label: string, run: () => Promise<ActionState>): Promise<ActionState> {
  await requireAdmin();
  try {
    return await run();
  } catch (error) {
    console.error(`[admin:${label}]`, error);
    return failure("Uložení se nepodařilo. Zkuste to prosím znovu.");
  }
}

function getId(formData: FormData): number | null {
  const parsed = idSchema.safeParse(formData.get("id"));
  return parsed.success ? parsed.data : null;
}

/* --- Nastavení --- */

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("settings", async () => {
    const parsed = settingsSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    const { welcomeMessage, startDate } = parsed.data;
    await sql`
      INSERT INTO app_settings (key, value, updated_at) VALUES
        ('welcome_message', ${welcomeMessage}, now()),
        ('start_date', ${startDate}, now())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
    refresh();
    return success("Uloženo – změny už jsou vidět v aplikaci.");
  });
}

/* --- Little Notes --- */

export async function saveNote(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("note", async () => {
    const parsed = noteSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    const n = parsed.data;
    const id = getId(formData);
    if (id) {
      await sql`UPDATE notes SET body = ${n.body}, signature = ${n.signature},
                is_published = ${n.isPublished}, is_pinned = ${n.isPinned} WHERE id = ${id}`;
    } else {
      await sql`INSERT INTO notes (body, signature, is_published, is_pinned)
                VALUES (${n.body}, ${n.signature}, ${n.isPublished}, ${n.isPinned})`;
    }
    refresh();
    return success(id ? "Vzkaz upraven." : "Vzkaz přidán.");
  });
}

export async function deleteNote(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("note-delete", async () => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM notes WHERE id = ${id}`;
    refresh();
    return success("Vzkaz smazán.");
  });
}

/* --- Surprise Box --- */

export async function saveSurprise(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("surprise", async () => {
    const parsed = surpriseSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    const s = parsed.data;
    const id = getId(formData);
    if (id) {
      await sql`UPDATE surprises SET title = ${s.title}, hint = ${s.hint}, content = ${s.content},
                unlock_date = ${s.unlockDate}::date, manually_unlocked = ${s.manuallyUnlocked} WHERE id = ${id}`;
    } else {
      await sql`INSERT INTO surprises (title, hint, content, unlock_date, manually_unlocked)
                VALUES (${s.title}, ${s.hint}, ${s.content}, ${s.unlockDate}::date, ${s.manuallyUnlocked})`;
    }
    refresh();
    return success(id ? "Překvapení upraveno." : "Překvapení přidáno.");
  });
}

export async function toggleSurpriseUnlock(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("surprise-unlock", async () => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    const unlock = formData.get("unlock") === "true";
    await sql`UPDATE surprises SET manually_unlocked = ${unlock} WHERE id = ${id}`;
    refresh();
    return success(unlock ? "Překvapení odemčeno." : "Ruční odemčení zrušeno.");
  });
}

export async function deleteSurprise(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("surprise-delete", async () => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM surprises WHERE id = ${id}`;
    refresh();
    return success("Překvapení smazáno.");
  });
}

/* --- Bucket List --- */

export async function saveBucketItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("bucket", async () => {
    const parsed = bucketItemSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    const b = parsed.data;
    const id = getId(formData);
    if (id) {
      await sql`UPDATE bucket_items SET title = ${b.title}, description = ${b.description} WHERE id = ${id}`;
    } else {
      await sql`INSERT INTO bucket_items (title, description) VALUES (${b.title}, ${b.description})`;
    }
    refresh();
    return success(id ? "Přání upraveno." : "Přání přidáno.");
  });
}

export async function toggleBucketItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("bucket-toggle", async () => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    const done = formData.get("done") === "true";
    await sql`UPDATE bucket_items SET is_done = ${done},
              done_at = CASE WHEN ${done} THEN (now() AT TIME ZONE 'Europe/Prague')::date ELSE NULL END,
              done_by = CASE WHEN ${done} THEN 'kaja' ELSE NULL END
              WHERE id = ${id}`;
    refresh();
    return success(done ? "Splněno!" : "Vráceno mezi přání.");
  });
}

export async function deleteBucketItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("bucket-delete", async () => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM bucket_items WHERE id = ${id}`;
    refresh();
    return success("Přání smazáno.");
  });
}

/* --- Date Planner (soukromé návrhy) --- */

export async function updatePlan(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("plan", async () => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    const parsed = planUpdateSchema.safeParse(fields(formData));
    if (!parsed.success) return failure(firstError(parsed.error));
    await sql`UPDATE date_plans SET status = ${parsed.data.status}, admin_note = ${parsed.data.adminNote}
              WHERE id = ${id}`;
    revalidatePath("/admin", "layout");
    return success("Návrh uložen.");
  });
}

export async function deletePlan(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return guarded("plan-delete", async () => {
    const id = getId(formData);
    if (!id) return failure("Neplatný záznam.");
    await sql`DELETE FROM date_plans WHERE id = ${id}`;
    revalidatePath("/admin", "layout");
    return success("Návrh smazán.");
  });
}
