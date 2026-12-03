import { getCurrentUser } from "@/lib/auth";
import { sql } from "@/lib/db";
import { idSchema } from "@/lib/validation";

/** Fotky ze Vzpomínek – jen pro přihlášené. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getCurrentUser())) return new Response("Unauthorized", { status: 401 });
  const parsed = idSchema.safeParse((await params).id);
  if (!parsed.success) return new Response("Not found", { status: 404 });

  const [row] = await sql<{ type: string; data: string }>`
    SELECT photo_type AS type, encode(photo, 'base64') AS data
    FROM memories WHERE id = ${parsed.data} AND photo IS NOT NULL`;
  if (!row) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(row.data, "base64"), {
    headers: {
      "Content-Type": row.type,
      // Fotka se pod stejným id nemění; soukromá cache jen v zařízení.
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
