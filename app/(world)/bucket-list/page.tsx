import type { Metadata } from "next";
import { PageHeader } from "@/components/world/PageHeader";
import { EmptyState } from "@/components/world/EmptyState";
import { Avatar, Byline } from "@/components/world/Avatar";
import { DeleteButton } from "@/components/world/DeleteButton";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { CheckIcon } from "@/components/Icons";
import { addWish, deleteWish, toggleWish } from "@/lib/actions/world";
import { getCurrentUser } from "@/lib/auth";
import { getBucketItems } from "@/lib/data/public";
import { formatDate } from "@/lib/format";
import { ADMIN_PERSON, PEOPLE } from "@/lib/people";

export const metadata: Metadata = { title: "Naše přání" };

export default async function BucketListPage() {
  const [me, items] = await Promise.all([getCurrentUser(), getBucketItems()]);
  const open = items.filter((i) => !i.isDone);
  const done = items.filter((i) => i.isDone);
  const pct = items.length ? Math.round((done.length / items.length) * 100) : 0;

  return (
    <main>
      <PageHeader eyebrow="Our Bucket List" title="Naše přání" description="Co chceme spolu zažít. Přidávat a odškrtávat můžeme oba." />

      <ActionForm action={addWish} resetOnSuccess className="card mb-5 flex items-center gap-2 p-2 pl-4">
        <input name="title" required maxLength={140} placeholder="Nové přání…" className="min-h-11 flex-1 bg-transparent text-[1rem] outline-none placeholder:text-[#b39aa2]" />
        <SubmitButton pendingLabel="…" className="min-h-11 px-4 py-2 text-[0.9375rem]">
          Přidat
        </SubmitButton>
      </ActionForm>

      {items.length === 0 ? (
        <EmptyState title="Seznam je zatím prázdný" text="Napiš první společné přání." />
      ) : (
        <>
          <div className="card mb-4 p-5">
            <div className="flex items-baseline justify-between">
              <p className="font-display text-2xl font-extrabold tabular-nums">
                {done.length}
                <span className="text-muted">/{items.length}</span>
                <span className="ml-1.5 text-base font-semibold text-muted">splněno</span>
              </p>
              <span className="text-sm font-semibold text-muted tabular-nums">{pct} %</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-petal">
              <div className="h-full rounded-full bg-rose" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <ul className="card divide-y divide-line px-4">
            {[...open, ...done].map((item) => (
              <li key={item.id} className="flex items-start gap-3 py-3">
                <ActionForm action={toggleWish} quiet>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="done" value={String(!item.isDone)} />
                  <button
                    type="submit"
                    aria-label={item.isDone ? "Vrátit mezi přání" : "Označit jako splněné"}
                    className="-m-1.5 grid h-11 w-11 place-items-center"
                  >
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-full border-2 transition-colors ${
                        item.isDone ? "border-rose bg-rose text-white" : "border-line"
                      }`}
                    >
                      {item.isDone && <CheckIcon size={15} strokeWidth={2.6} />}
                    </span>
                  </button>
                </ActionForm>
                <div className="min-w-0 flex-1 pt-1.5">
                  <p className={`text-[1rem] font-semibold ${item.isDone ? "text-muted line-through decoration-rose/50" : ""}`}>{item.title}</p>
                  {item.description && <p className="mt-0.5 text-sm text-muted">{item.description}</p>}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Byline person={item.author} className="!text-xs" />
                    {item.isDone && item.doneBy && (
                      <span className="flex items-center gap-1.5 text-xs text-muted tabular-nums">
                        <Avatar person={item.doneBy} size={18} /> splnil{item.doneBy === "verca" ? "a" : ""} {PEOPLE[item.doneBy].name}
                        {item.doneAt && ` · ${formatDate(item.doneAt)}`}
                      </span>
                    )}
                  </div>
                </div>
                {(item.author === me || me === ADMIN_PERSON) && <DeleteButton action={deleteWish} id={item.id} label="×" confirm="Smazat přání?" />}
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
