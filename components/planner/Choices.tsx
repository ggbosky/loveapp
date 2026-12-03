"use client";

import { CheckIcon } from "@/components/Icons";

type ChipProps = { label: string; selected: boolean; onToggle: () => void; role?: "radio" | "checkbox" };

/** Dotykový "chip" – min. 44 px na výšku. */
export function Chip({ label, selected, onToggle, role = "checkbox" }: ChipProps) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={onToggle}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-[0.9375rem] transition-all duration-200 active:scale-[0.97] ${
        selected
          ? "border-burgundy bg-burgundy text-bg shadow-[var(--shadow-lift)]"
          : "border-line bg-card text-ink hover:border-gold"
      }`}
    >
      {selected && <CheckIcon size={15} strokeWidth={2.2} className="text-gold" />}
      {label}
    </button>
  );
}

type OptionCardProps = { title: string; hint?: string; selected: boolean; onSelect: () => void };

export function OptionCard({ title, hint, selected, onSelect }: OptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`flex w-full min-h-[68px] items-center gap-4 rounded-[1.25rem] border px-5 py-4 text-left transition-all duration-200 active:scale-[0.99] ${
        selected ? "border-burgundy bg-blush/60 shadow-[var(--shadow-soft)]" : "border-line bg-card hover:border-gold"
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-[1.3125rem] leading-snug text-ink">{title}</span>
        {hint && <span className="mt-0.5 block text-sm text-muted">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors ${
          selected ? "border-burgundy bg-burgundy text-gold" : "border-line"
        }`}
      >
        {selected && <CheckIcon size={14} strokeWidth={2.4} />}
      </span>
    </button>
  );
}

type ChoiceGroupProps = {
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
};

/** Skupina jedné volby (opětovné klepnutí výběr zruší). */
export function ChoiceGroup({ legend, options, value, onChange }: ChoiceGroupProps) {
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div role="radiogroup" aria-label={legend} className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Chip
            key={option}
            role="radio"
            label={option}
            selected={value === option}
            onToggle={() => onChange(value === option ? "" : option)}
          />
        ))}
      </div>
    </fieldset>
  );
}
