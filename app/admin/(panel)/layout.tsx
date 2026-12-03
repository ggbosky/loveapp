import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { getAdminOverview } from "@/lib/data/admin";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const overview = await getAdminOverview();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-2xl px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between pt-4">
        <div>
          <p className="eyebrow">Our Little World</p>
          <p className="mt-1 font-display font-semibold text-2xl">Administrace</p>
        </div>
        <div className="flex items-center gap-1">
          <Link href="/dashboard" className="btn btn-ghost px-3 text-sm">
            Aplikace
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="btn btn-secondary px-4 text-sm">
              Odhlásit
            </button>
          </form>
        </div>
      </header>
      <div className="mt-5 mb-8">
        <AdminNav newPlans={overview?.newPlans ?? 0} />
      </div>
      {children}
    </div>
  );
}
