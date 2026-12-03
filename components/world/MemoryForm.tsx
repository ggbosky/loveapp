"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { addMemory } from "@/lib/actions/world";
import { PhotoIcon, PlusIcon } from "@/components/Icons";

const MAX_SIDE = 1600;

/** Zmenší fotku v prohlížeči (max. 1600 px, JPEG) – rychlejší nahrávání, menší databáze. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("toBlob"))), "image/jpeg", 0.82),
  );
}

export function MemoryForm({ today }: { today: string }) {
  const [state, formAction] = useActionState(addMemory, null);
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.ok) return;
    formRef.current?.reset();
    // Po úspěšném uložení formulář zavřeme.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(null);
    setOpen(false);
  }, [state]);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLocalError(null);
    const data = new FormData(e.currentTarget);
    const file = data.get("photo");
    if (file instanceof File && file.size > 0) {
      try {
        data.set("photo", await shrink(file), "photo.jpg");
      } catch {
        if (file.size > 3_500_000) {
          setLocalError("Tuhle fotku se nepodařilo zpracovat. Zkus jinou.");
          return;
        }
      }
    }
    startTransition(() => formAction(data));
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary w-full">
        <PlusIcon size={20} strokeWidth={2.2} />
        Přidat vzpomínku
      </button>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="card animate-rise space-y-4 p-4">
      <label className="relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl bg-surface text-center">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Náhled fotky" className="max-h-72 w-full object-cover" />
        ) : (
          <>
            <PhotoIcon size={34} className="text-rose" />
            <span className="mt-2 font-display font-bold text-rose-ink">Vybrat fotku</span>
            <span className="text-xs text-muted">nebo vyfotit</span>
          </>
        )}
        <input
          type="file"
          name="photo"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? URL.createObjectURL(f) : null);
          }}
        />
      </label>
      <label className="block">
        <span className="label">Název</span>
        <input name="title" required maxLength={120} placeholder="Naše první rande…" className="field" />
      </label>
      <label className="block">
        <span className="label">Kdy to bylo</span>
        <input name="memoryDate" type="date" max={today} defaultValue={today} className="field tabular-nums" />
      </label>
      <label className="block">
        <span className="label">Na co chceme vzpomínat</span>
        <textarea name="body" maxLength={2000} rows={3} placeholder="Co se stalo, co jsme cítili…" className="field resize-y" />
      </label>

      {(localError || (state && !state.ok)) && (
        <p role="alert" className="rounded-xl bg-petal px-3.5 py-2.5 text-sm text-rose-ink">
          {localError ?? state?.message}
        </p>
      )}

      <div className="flex gap-2">
        <button type="button" onClick={() => setOpen(false)} className="btn btn-secondary flex-1">
          Zrušit
        </button>
        <button type="submit" disabled={pending} className="btn btn-primary flex-[2]">
          {pending ? "Nahrávám…" : "Uložit vzpomínku"}
        </button>
      </div>
    </form>
  );
}
