"use client";

import type { Person } from "@/lib/people";
import { failure, type ActionState } from "./state";

/* Statická ukázka na GitHub Pages – nic se neukládá. */
const DEMO = "Tohle je jen ukázka na github.io – ukládání funguje v plné verzi aplikace.";
const demo: (state: ActionState, formData: FormData) => Promise<ActionState> = async () => failure(DEMO);

export const addNote = demo;
export const deleteNote = demo;
export const addHeartEntry = demo;
export const replyHeartEntry = demo;
export const deleteHeartEntry = demo;
export const addComfort = demo;
export const deleteComfort = demo;
export const addMemory = demo;
export const deleteMemory = demo;
export const addWish = demo;
export const toggleWish = demo;
export const deleteWish = demo;
export const addMeetup = demo;
export const deleteMeetup = demo;

export type HugResult = { ok: true; message: string | null; from: Person } | { ok: false; error: string };

export async function needHug(): Promise<HugResult> {
  return { ok: true, message: null, from: "kaja" };
}
