"use client";

import { useActionState, useEffect, useRef } from "react";
import type { ActionState } from "@/lib/actions/state";

type ActionFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  /** Po úspěchu vyprázdní formulář (pro "přidat nový"). */
  resetOnSuccess?: boolean;
  /** Potvrzovací dotaz před odesláním (např. mazání). */
  confirmMessage?: string;
  /** Nezobrazovat hlášku o úspěchu (malé inline formuláře). */
  quiet?: boolean;
};

export function ActionForm({ action, children, className, resetOnSuccess, confirmMessage, quiet }: ActionFormProps) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  const showMessage = state && (!state.ok || !quiet);

  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirmMessage && !window.confirm(confirmMessage)) e.preventDefault();
      }}
    >
      {children}
      {showMessage && (
        <p
          key={state.at}
          role={state.ok ? "status" : "alert"}
          className={`mt-3 animate-fade rounded-xl px-3.5 py-2.5 text-sm ${
            state.ok ? "bg-surface text-ink" : "bg-petal/60 text-rose-ink"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
