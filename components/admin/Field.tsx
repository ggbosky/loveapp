/* Pole formulářů administrace. Popisek obaluje pole, takže není potřeba generovat id. */

type BaseProps = { label: string; name: string; hint?: string; defaultValue?: string | null; required?: boolean; maxLength?: number; placeholder?: string };

export function TextField({ label, name, hint, defaultValue, required, maxLength, placeholder, type = "text" }: BaseProps & { type?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        className="field tabular-nums"
      />
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function TextArea({ label, name, hint, defaultValue, required, maxLength, placeholder, rows = 4 }: BaseProps & { rows?: number }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue ?? ""}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        className="field resize-y"
      />
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Checkbox({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-5 w-5 accent-[#6E2634]" />
      {label}
    </label>
  );
}
