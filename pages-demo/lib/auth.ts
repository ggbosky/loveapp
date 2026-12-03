import type { Person } from "@/lib/people";

/* Statická ukázka: bez přihlášení, prohlíží se jako Verča. */
export async function getCurrentUser(): Promise<Person | null> {
  return "verca";
}
export async function requireUser(): Promise<Person> {
  return "verca";
}
export async function isAdmin() {
  return false;
}
