import type { Person } from "@/lib/people";

export type Settings = { welcomeMessage: string; startDate: string };

export type PublicNote = { id: number; author: Person; body: string; signature: string | null; isPinned: boolean; createdAt: string };

/** Veřejný tvar překvapení – `content` je vyplněný pouze u odemčených. */
export type PublicSurprise = {
  id: number;
  title: string;
  hint: string | null;
  unlockDate: string | null;
  isUnlocked: boolean;
  content: string | null;
};

export type BucketItem = {
  id: number;
  author: Person;
  title: string;
  description: string | null;
  isDone: boolean;
  doneAt: string | null;
  doneBy: Person | null;
};

export type AdminNote = PublicNote & { isPublished: boolean };

export type AdminSurprise = {
  id: number;
  title: string;
  hint: string | null;
  content: string;
  unlockDate: string | null;
  manuallyUnlocked: boolean;
  isUnlocked: boolean;
  createdAt: string;
};

export type PlanStatus = "new" | "planned" | "done" | "archived";

export type DatePlan = {
  id: number;
  author: Person;
  atmosphere: string;
  activities: string[];
  whenMode: "day" | "date" | "open";
  preferredDay: string | null;
  exactDate: string | null;
  timeOfDay: string | null;
  outfit: string | null;
  surprisePref: string | null;
  ambience: string | null;
  distance: string | null;
  food: string | null;
  avoid: string | null;
  qJoy: string | null;
  qDream: string | null;
  qPerfectDay: string | null;
  qWish: string | null;
  status: PlanStatus;
  adminNote: string | null;
  createdAt: string;
};

export type HeartEntry = {
  id: number;
  author: Person;
  mood: string | null;
  body: string;
  reply: string | null;
  replyAuthor: Person | null;
  createdAt: string;
};

export type ComfortMessage = { id: number; author: Person; body: string; createdAt: string };

export type Memory = {
  id: number;
  author: Person;
  title: string;
  body: string | null;
  memoryDate: string | null;
  hasPhoto: boolean;
  createdAt: string;
};
