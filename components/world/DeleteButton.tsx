import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import type { ActionState } from "@/lib/actions/state";

type Props = { action: (s: ActionState, f: FormData) => Promise<ActionState>; id: number; label?: string; confirm?: string };

/** Malé tlačítko "Smazat" s potvrzením. */
export function DeleteButton({ action, id, label = "Smazat", confirm = "Opravdu smazat?" }: Props) {
  return (
    <ActionForm action={action} confirmMessage={confirm} quiet>
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="ghost" pendingLabel="Mažu…" className="min-h-11 px-2 py-1 text-sm font-semibold text-muted">
        {label}
      </SubmitButton>
    </ActionForm>
  );
}
