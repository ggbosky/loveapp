"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Přehled" },
  { href: "/admin/plans", label: "Rande" },
  { href: "/admin/notes", label: "Vzkazy" },
  { href: "/admin/surprises", label: "Překvapení" },
  { href: "/admin/bucket-list", label: "Přání" },
];

export function AdminNav({ newPlans }: { newPlans: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Administrace" className="flex flex-wrap gap-1.5">
      {LINKS.map(({ href, label }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors ${
              active ? "border-rose bg-rose text-white" : "border-line bg-card text-ink hover:border-rose"
            }`}
          >
            {label}
            {href === "/admin/plans" && newPlans > 0 && (
              <span className={`rounded-full px-1.5 text-xs tabular-nums ${active ? "bg-white text-rose-ink" : "bg-petal text-rose-ink"}`}>
                {newPlans}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
