import { PEOPLE, type Person } from "@/lib/people";

/** Kulatá "fotka" s iniciálou – Kája fialová, Verča růžová. */
export function Avatar({ person, size = 28 }: { person: Person; size?: number }) {
  const p = PEOPLE[person];
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center rounded-full font-display font-extrabold text-white"
      style={{ width: size, height: size, background: p.color, fontSize: size * 0.46 }}
    >
      {p.initial}
    </span>
  );
}

/** "Avatar + jméno + datum" – kdo co přidal. */
export function Byline({ person, date, className = "" }: { person: Person; date?: string; className?: string }) {
  return (
    <span className={`flex items-center gap-2 text-sm ${className}`}>
      <Avatar person={person} size={24} />
      <span className="font-semibold" style={{ color: PEOPLE[person].color }}>
        {PEOPLE[person].name}
      </span>
      {date && <span className="text-muted tabular-nums">· {date}</span>}
    </span>
  );
}
