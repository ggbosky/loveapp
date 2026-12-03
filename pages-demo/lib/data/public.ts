import type { Person } from "@/lib/people";
import type { BucketItem, ComfortMessage, HeartEntry, Memory, PublicNote, PublicSurprise } from "./types";

/* Ukázková data pro statickou verzi na GitHub Pages. */

const NOTES: PublicNote[] = [
  { id: 1, author: "kaja", body: "Děkuju, že se s tebou i obyčejné úterý promění v něco, na co se těším.", signature: null, isPinned: true, createdAt: "2026-12-03" },
  { id: 2, author: "verca", body: "Miluju tě, Kájo. Díky, že jsi.", signature: null, isPinned: false, createdAt: "2026-11-28" },
  { id: 3, author: "kaja", body: "Jsi moje nejoblíbenější místo.", signature: null, isPinned: false, createdAt: "2026-11-15" },
];

const SURPRISES: PublicSurprise[] = [
  { id: 1, title: "Jen tak", hint: null, unlockDate: null, isUnlocked: true, content: "Tenhle víkend vařím já. Ty jen vybereš film." },
  { id: 2, title: "K našemu prvnímu měsíci", hint: "Otevři, až uplyne první společný měsíc.", unlockDate: "2026-12-07", isUnlocked: false, content: null },
  { id: 3, title: "Vánoční", hint: "Až pod stromečkem.", unlockDate: "2026-12-24", isUnlocked: false, content: null },
];

const BUCKET: BucketItem[] = [
  { id: 1, author: "verca", title: "Vidět společně východ slunce na horách", description: "Termos s kakaem povinný.", isDone: false, doneAt: null, doneBy: null },
  { id: 2, author: "kaja", title: "Uvařit spolu večeři z jiné země", description: null, isDone: false, doneAt: null, doneBy: null },
  { id: 3, author: "verca", title: "Víkend u moře", description: null, isDone: false, doneAt: null, doneBy: null },
  { id: 4, author: "kaja", title: "První společná procházka Prahou v noci", description: null, isDone: true, doneAt: "2026-11-07", doneBy: "verca" },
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

const HEART: HeartEntry[] = [
  { id: 1, author: "verca", mood: "Stesk", body: "Dneska se mi po tobě strašně stýská.", reply: "Za hodinu jsem u tebe.", replyAuthor: "kaja", createdAt: "2026-12-02 21:14" },
];

const MEMORIES: Memory[] = [
  { id: 1, author: "verca", title: "Naše první procházka", body: "Byla zima a ty jsi mi dal svoji šálu.", memoryDate: "2026-11-07", hasPhoto: false, createdAt: "2026-11-08" },
];

export async function getHeartEntries(limit = 100): Promise<HeartEntry[]> {
  return HEART.slice(0, limit);
}

export async function getComfortMessages(author: Person): Promise<ComfortMessage[]> {
  void author;
  return [];
}

export async function countComfortMessages(author: Person): Promise<number> {
  return author === "kaja" ? 3 : 0;
}

export async function getMemories(limit = 200): Promise<Memory[]> {
  return MEMORIES.slice(0, limit);
}
