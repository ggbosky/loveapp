import type { Metadata } from "next";
import { getAdminBucketItems } from "@/lib/data/admin";
import { deleteBucketItem, saveBucketItem, toggleBucketItem } from "@/lib/actions/admin";
import { ActionForm } from "@/components/forms/ActionForm";
import { SubmitButton } from "@/components/forms/SubmitButton";
import { AdminSection } from "@/components/admin/AdminSection";
import { TextArea, TextField } from "@/components/admin/Field";
import { formatDate } from "@/lib/format";
import type { BucketItem } from "@/lib/data/types";
import { Byline } from "@/components/world/Avatar";

export const metadata: Metadata = { title: "Our Bucket List" };

function BucketFields({ item }: { item?: BucketItem }) {
  return (
    <>
      {item && <input type="hidden" name="id" value={item.id} />}
      <TextField label="Přání" name="title" defaultValue={item?.title} required maxLength={140} />
      <TextArea label="Poznámka (volitelné)" name="description" defaultValue={item?.description} maxLength={500} rows={2} />
    </>
  );
}

export default async function AdminBucketPage() {
  const items = await getAdminBucketItems();
  return (
    <main>
      <AdminSection title="Nové přání">
        <ActionForm action={saveBucketItem} resetOnSuccess className="card space-y-4 p-5">
          <BucketFields />
          <SubmitButton>Přidat přání</SubmitButton>
        </ActionForm>
      </AdminSection>

      <AdminSection title="Our Bucket List" description={`${items.filter((i) => i.isDone).length} z ${items.length} splněno`}>
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className={`card p-5 ${item.isDone ? "opacity-80" : ""}`}>
              <p className={`text-[1.0625rem] font-medium ${item.isDone ? "line-through decoration-rose" : ""}`}>{item.title}</p>
              {item.description && <p className="mt-0.5 text-sm text-muted">{item.description}</p>}
              <Byline person={item.author} className="mt-2" />
              {item.doneAt && <p className="mt-1 text-xs text-muted tabular-nums">Splněno {formatDate(item.doneAt)}</p>}

              <div className="mt-3 flex flex-wrap gap-2">
                <ActionForm action={toggleBucketItem} quiet>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="done" value={String(!item.isDone)} />
                  <SubmitButton variant={item.isDone ? "secondary" : "primary"} className="min-h-11 px-4 py-2 text-sm">
                    {item.isDone ? "Vrátit mezi přání" : "Označit jako splněné"}
                  </SubmitButton>
                </ActionForm>
                <ActionForm action={deleteBucketItem} confirmMessage="Opravdu smazat toto přání?" quiet>
                  <input type="hidden" name="id" value={item.id} />
                  <SubmitButton variant="danger" pendingLabel="Mažu…" className="min-h-11 px-4 py-2 text-sm">
                    Smazat
                  </SubmitButton>
                </ActionForm>
              </div>

              <details className="mt-2">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold text-rose-ink">
                  Upravit
                </summary>
                <ActionForm action={saveBucketItem} className="mt-2 space-y-4">
                  <BucketFields item={item} />
                  <SubmitButton>Uložit</SubmitButton>
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
      </AdminSection>
    </main>
  );
}
