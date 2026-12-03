import type { BucketItem, PublicNote, PublicSurprise } from "./types";

/* Ukázková data pro statickou verzi na GitHub Pages. */

const NOTES: PublicNote[] = [
  { id: 1, body: "Děkuju, že se s tebou i obyčejné úterý promění v něco, na co se těším.", signature: "Tvůj", isPinned: true, createdAt: "2026-12-03" },
  { id: 2, body: "Ráno jsem si vzpomněl na tvůj smích v kavárně. Celý den jsem se pak usmíval.", signature: null, isPinned: false, createdAt: "2026-11-28" },
  { id: 3, body: "Jsi moje nejoblíbenější místo.", signature: "Já", isPinned: false, createdAt: "2026-11-15" },
];

const SURPRISES: PublicSurprise[] = [
  { id: 1, title: "Jen tak", hint: null, unlockDate: null, isUnlocked: true, content: "Tenhle víkend vařím já. Ty jen vybereš film." },
  { id: 2, title: "K našemu prvnímu měsíci", hint: "Otevři, až uplyne první společný měsíc.", unlockDate: "2026-12-07", isUnlocked: false, content: null },
  { id: 3, title: "Vánoční", hint: "Až pod stromečkem.", unlockDate: "2026-12-24", isUnlocked: false, content: null },
];

const BUCKET: BucketItem[] = [
  { id: 1, title: "Vidět společně východ slunce na horách", description: "Termos s kakaem povinný.", isDone: false, doneAt: null },
  { id: 2, title: "Uvařit spolu večeři z jiné země", description: null, isDone: false, doneAt: null },
  { id: 3, title: "Víkend u moře", description: null, isDone: false, doneAt: null },
  { id: 4, title: "První společná procházka Prahou v noci", description: null, isDone: true, doneAt: "2026-11-07" },
];

export async function getPublicNotes(limit = 100): Promise<PublicNote[]> {
  return NOTES.slice(0, limit);
}

export async function getPublicSurprises(): Promise<PublicSurprise[]> {
  return SURPRISES;
}

export async function getBucketItems(): Promise<BucketItem[]> {
  return [...BUCKET].sort((a, b) => Number(a.isDone) - Number(b.isDone));
}
