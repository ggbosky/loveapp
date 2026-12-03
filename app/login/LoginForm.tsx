"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/lib/actions/auth";
import { PEOPLE, PERSONS, type Person } from "@/lib/people";
import { Avatar } from "@/components/world/Avatar";

export function LoginForm({ withPassword }: { withPassword: boolean }) {
  const [state, action, pending] = useActionState(loginAction, null);
  const [person, setPerson] = useState<Person | null>(null);

  return (
    <form action={action} className="space-y-5">
      <fieldset>
        <legend className="label text-center">Kdo jsi?</legend>
        <div className="grid grid-cols-2 gap-3" role={withPassword ? "radiogroup" : undefined}>
          {PERSONS.map((p) => (
            <button
              key={p}
              type={withPassword ? "button" : "submit"}
              name={withPassword ? undefined : "person"}
              value={withPassword ? undefined : p}
              disabled={!withPassword && pending}
              role={withPassword ? "radio" : undefined}
              aria-checked={withPassword ? person === p : undefined}
              onClick={() => setPerson(p)}
              className={`flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-[1.375rem] border-2 bg-white shadow-[var(--shadow-soft)] transition-all active:scale-[0.97] ${
                person === p ? "border-rose" : "border-transparent"
              }`}
            >
              <Avatar person={p} size={56} />
              <span className="font-display text-lg font-bold">{PEOPLE[p].name}</span>
            </button>
          ))}
        </div>
      </fieldset>
      {withPassword && <input type="hidden" name="person" value={person ?? ""} />}

      {withPassword && person && (
        <div className="animate-rise">
          <label className="block">
            <span className="label">Heslo</span>
            <input name="password" type="password" autoComplete="current-password" required autoFocus className="field" />
          </label>
        </div>
      )}

      {state && !state.ok && (
        <p role="alert" className="rounded-xl bg-white px-3.5 py-2.5 text-sm text-rose-ink">
          {state.message}
        </p>
      )}

      {withPassword ? (
        <button type="submit" disabled={pending || !person} className="btn btn-primary w-full">
          {pending ? "Otevírám…" : person ? `Jsem ${PEOPLE[person].name}` : "Vyber se"}
        </button>
      ) : (
        pending && <p className="text-center text-sm text-muted">Otevírám…</p>
      )}
    </form>
  );
}
