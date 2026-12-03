/** Dva obyvatelé našeho malého světa. Kája je zároveň správce (administrace). */
export const PEOPLE = {
  kaja: { name: "Kája", vocative: "Kájo", accusative: "Káju", dative: "Kájovi", initial: "K", color: "#5856D6" },
  verca: { name: "Verča", vocative: "Verčo", accusative: "Verču", dative: "Verče", initial: "V", color: "#FF2D55" },
} as const;

export type Person = keyof typeof PEOPLE;
export const PERSONS = Object.keys(PEOPLE) as Person[];
export const ADMIN_PERSON: Person = "kaja";

export const isPerson = (value: unknown): value is Person => value === "kaja" || value === "verca";
export const personName = (p: Person) => PEOPLE[p].name;
export const otherPerson = (p: Person): Person => (p === "kaja" ? "verca" : "kaja");

/** Minulý čas podle osoby: past("verca", "napsal") → "napsala". */
export const past = (p: Person, stem: string) => (p === "verca" ? `${stem}a` : stem);
