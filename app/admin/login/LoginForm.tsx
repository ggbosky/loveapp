"use client";

import { useActionState } from "react";
import { loginAction } from "@/lib/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="label">Heslo</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          autoFocus
          className="field"
        />
      </label>
      {state && !state.ok && (
        <p role="alert" className="rounded-xl bg-blush/60 px-3.5 py-2.5 text-sm text-burgundy">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "Přihlašuji…" : "Přihlásit se"}
      </button>
    </form>
  );
}
