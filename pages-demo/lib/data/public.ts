import type { Person } from "@/lib/people";
import type { BucketItem, ComfortMessage, HeartEntry, Meetup, Memory, PublicNote } from "./types";

/* Statická ukázka pro GitHub Pages: žádná data, všechno si přidáte sami ve skutečné verzi. */

export async function getPublicNotes(limit = 100): Promise<PublicNote[]> {
  void limit;
  return [];
}

export async function getBucketItems(): Promise<BucketItem[]> {
  return [];
}

export async function getHeartEntries(limit = 100): Promise<HeartEntry[]> {
  void limit;
  return [];
}

export async function getComfortMessages(author: Person): Promise<ComfortMessage[]> {
  void author;
  return [];
}

export async function countComfortMessages(author: Person): Promise<number> {
  void author;
  return 0;
}

export async function getMemories(limit = 200): Promise<Memory[]> {
  void limit;
  return [];
}

export async function getMeetups(): Promise<Meetup[]> {
  return [];
}
