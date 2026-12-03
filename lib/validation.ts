import { z } from "zod";
import {
  ACTIVITIES, AMBIENCES, ATMOSPHERES, DAYS, DISTANCES, OUTFITS, SURPRISE_PREFS, TIMES,
} from "./planner-options";
import { parseISODate } from "./dates";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Text může mít nejvýše ${max} znaků.`)
    .optional()
    .transform((v) => (v ? v : null));

const oneOfOptional = <T extends readonly string[]>(values: T) =>
  z
    .union([z.enum(values as unknown as [string, ...string[]]), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v ? v : null));

const isoDate = z
  .string()
  .trim()
  .refine((v) => parseISODate(v) !== null, "Neplatné datum.");

export const datePlanSchema = z
  .object({
    atmosphere: z.enum(ATMOSPHERES.map((a) => a.value) as [string, ...string[]], "Vyberte atmosféru."),
    activities: z
      .array(z.enum(ACTIVITIES as unknown as [string, ...string[]]))
      .min(1, "Vyberte alespoň jednu aktivitu.")
      .max(ACTIVITIES.length),
    whenMode: z.enum(["day", "date", "open"]),
    preferredDay: oneOfOptional(DAYS),
    exactDate: z.union([isoDate, z.literal(""), z.null()]).optional().transform((v) => (v ? v : null)),
    timeOfDay: oneOfOptional(TIMES),
    outfit: oneOfOptional(OUTFITS),
    surprisePref: oneOfOptional(SURPRISE_PREFS),
    ambience: oneOfOptional(AMBIENCES),
    distance: oneOfOptional(DISTANCES),
    food: optionalText(300),
    avoid: optionalText(500),
    qJoy: optionalText(1000),
    qDream: optionalText(1000),
    qPerfectDay: optionalText(1000),
    qWish: optionalText(1000),
  })
  .superRefine((data, ctx) => {
    if (data.whenMode === "date" && !data.exactDate) {
      ctx.addIssue({ code: "custom", path: ["exactDate"], message: "Vyberte konkrétní datum." });
    }
  })
  .transform((data) => ({
    ...data,
    // Uložíme jen údaje, které ke zvolenému režimu patří.
    preferredDay: data.whenMode === "day" ? data.preferredDay : null,
    exactDate: data.whenMode === "date" ? data.exactDate : null,
    timeOfDay: data.whenMode === "open" ? null : data.timeOfDay,
  }));

export type DatePlanInput = z.input<typeof datePlanSchema>;
export type DatePlanData = z.output<typeof datePlanSchema>;

/* --- Administrace --- */

const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

export const settingsSchema = z.object({
  welcomeMessage: z.string().trim().min(1, "Vzkaz nesmí být prázdný.").max(1200, "Vzkaz je příliš dlouhý."),
  startDate: isoDate,
});

export const noteSchema = z.object({
  body: z.string().trim().min(1, "Napište text vzkazu.").max(1000, "Vzkaz je příliš dlouhý."),
  signature: optionalText(60),
  isPublished: checkbox,
  isPinned: checkbox,
});

export const bucketItemSchema = z.object({
  title: z.string().trim().min(1, "Vyplňte přání.").max(140),
  description: optionalText(500),
});

export const planUpdateSchema = z.object({
  status: z.enum(["new", "planned", "done", "archived"]),
  adminNote: optionalText(2000),
});

export const idSchema = z.coerce.number().int().positive();

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Zkontrolujte prosím vyplněné údaje.";
}

/* --- Společný svět (Kája i Verča) --- */

export const MOODS = ["Radost", "Klid", "Stesk", "Únava", "Smutek", "Naštvání"] as const;

export const userNoteSchema = z.object({
  body: z.string().trim().min(1, "Napiš text vzkazu.").max(1000, "Vzkaz je příliš dlouhý."),
});

export const heartEntrySchema = z.object({
  mood: oneOfOptional(MOODS),
  body: z.string().trim().min(1, "Napiš, co máš na srdci.").max(4000, "Text je příliš dlouhý."),
});

export const heartReplySchema = z.object({
  reply: z.string().trim().min(1, "Napiš odpověď.").max(2000, "Odpověď je příliš dlouhá."),
});

export const comfortSchema = z.object({
  body: z.string().trim().min(1, "Napiš povzbuzení.").max(1000, "Text je příliš dlouhý."),
});

export const memorySchema = z.object({
  title: z.string().trim().min(1, "Pojmenuj vzpomínku.").max(120, "Název je příliš dlouhý."),
  body: optionalText(2000),
  memoryDate: z.union([isoDate, z.literal("")]).optional().transform((v) => (v ? v : null)),
});

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_PHOTO_BYTES = 3_500_000;

export const meetupSchema = z
  .object({
    startDate: isoDate,
    endDate: z.union([isoDate, z.literal("")]).optional().transform((v) => (v ? v : null)),
    place: optionalText(120),
    note: optionalText(1000),
  })
  .refine((m) => !m.endDate || m.endDate >= m.startDate, { message: "Konec nemůže být před začátkem.", path: ["endDate"] });
