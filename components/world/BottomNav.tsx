"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarHeartIcon, GiftIcon, HomeIcon, NoteIcon, StarIcon } from "@/components/Icons";

const ITEMS = [
  { href: "/dashboard", label: "Domů", Icon: HomeIcon },
  { href: "/notes", label: "Vzkazy", Icon: NoteIcon },
  { href: "/surprises", label: "Překvapení", Icon: GiftIcon },
  { href: "/bucket-list", label: "Přání", Icon: StarIcon },
  { href: "/planner", label: "Rande", Icon: CalendarHeartIcon },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Hlavní navigace"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-bg/85 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 px-2">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl text-[0.6875rem] font-medium transition-colors ${
                  active ? "text-burgundy" : "text-muted hover:text-ink"
                }`}
              >
                <Icon size={22} strokeWidth={active ? 1.9 : 1.6} />
                <span>{label}</span>
                <span
                  aria-hidden
                  className={`h-1 w-1 rounded-full transition-opacity ${active ? "bg-gold opacity-100" : "opacity-0"}`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
