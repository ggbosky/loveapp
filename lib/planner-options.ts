/** Možnosti Date Planneru – sdílené mezi klientem (průvodce) a serverem (validace). */

export const ATMOSPHERES = [
  { value: "Romantická a elegantní", hint: "Svíčky, hezké oblečení a pomalé tempo." },
  { value: "Útulná a pohodová", hint: "Žádný stres, hlavně být spolu." },
  { value: "Dobrodružná", hint: "Něco, co si budeme dlouho vyprávět." },
  { value: "Večerní a atmosférická", hint: "Světla města, tma a dobrá nálada." },
  { value: "Překvapení", hint: "Nechám to celé na tobě." },
] as const;

export const ACTIVITIES = [
  "Romantická večeře",
  "Kavárna a dezert",
  "Kino",
  "Bowling",
  "Procházka",
  "Wellness",
  "Kreativní aktivita",
  "Výlet",
  "Něco úplně nového",
] as const;

export const WHEN_MODES = [
  { value: "day", label: "Preferovaný den" },
  { value: "date", label: "Konkrétní datum" },
  { value: "open", label: "Nechám to na nás" },
] as const;

export const DAYS = [
  "Pondělí",
  "Úterý",
  "Středa",
  "Čtvrtek",
  "Pátek",
  "Sobota",
  "Neděle",
  "Kterýkoli den o víkendu",
  "Kterýkoli všední den",
] as const;

export const TIMES = ["Dopoledne", "Odpoledne", "Podvečer", "Večer", "Je mi to jedno"] as const;

export const OUTFITS = ["Elegantní", "Pohodlné"] as const;
export const SURPRISE_PREFS = ["Chci se nechat překvapit", "Chci vědět dopředu"] as const;
export const AMBIENCES = ["Klidné a intimní", "Rušnější a živé"] as const;
export const DISTANCES = ["Kousek od nás", "Do hodiny cesty", "Klidně i dál", "Je mi to jedno"] as const;
export const FOOD_SUGGESTIONS = [
  "Italská kuchyně",
  "Asijská kuchyně",
  "Česká klasika",
  "Něco sladkého",
  "Lehké a zdravé",
  "Street food",
] as const;

export type DetailsPrefill = { outfit: string; surprisePref: string; ambience: string; distance: string };

/** Rozumné předvyplnění kroku 4 podle zvolené atmosféry. */
export const DETAILS_PREFILL: Record<string, DetailsPrefill> = {
  "Romantická a elegantní": { outfit: "Elegantní", surprisePref: "Chci se nechat překvapit", ambience: "Klidné a intimní", distance: "Do hodiny cesty" },
  "Útulná a pohodová": { outfit: "Pohodlné", surprisePref: "Chci vědět dopředu", ambience: "Klidné a intimní", distance: "Kousek od nás" },
  "Dobrodružná": { outfit: "Pohodlné", surprisePref: "Chci se nechat překvapit", ambience: "Rušnější a živé", distance: "Klidně i dál" },
  "Večerní a atmosférická": { outfit: "Elegantní", surprisePref: "Chci se nechat překvapit", ambience: "Rušnější a živé", distance: "Do hodiny cesty" },
  "Překvapení": { outfit: "Pohodlné", surprisePref: "Chci se nechat překvapit", ambience: "Klidné a intimní", distance: "Je mi to jedno" },
};

export const QUESTIONS = [
  {
    key: "qJoy",
    label: "Co by ti na rande udělalo největší radost?",
    placeholder: "Třeba maličkost, která by tě potěšila…",
    starters: ["Kdybychom měli čas jen na sebe", "Malé překvapení po cestě", "Dobré jídlo a dlouhé povídání"],
  },
  {
    key: "qDream",
    label: "Co sis vždycky přála společně zažít?",
    placeholder: "Sen, nápad, místo…",
    starters: ["Vidět spolu západ slunce", "Tančit spolu", "Výlet bez plánu"],
  },
  {
    key: "qPerfectDay",
    label: "Jak by vypadal tvůj perfektní den?",
    placeholder: "Od rána do večera…",
    starters: ["Pomalé ráno a snídaně", "Celý den venku", "Večer zachumlaní doma"],
  },
  {
    key: "qWish",
    label: "Máš ještě nějaké vlastní přání?",
    placeholder: "Cokoli, co by se sem nevešlo jinde…",
    starters: [],
  },
] as const;

export type QuestionKey = (typeof QUESTIONS)[number]["key"];
