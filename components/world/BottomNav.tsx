"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarHeartIcon, HeartOutlineIcon, HomeIcon, NoteIcon, PhotoIcon } from "@/components/Icons";

const ITEMS = [
  { href: "/dashboard", label: "Domů", Icon: HomeIcon },
  { href: "/notes", label: "Vzkazy", Icon: NoteIcon },
  { href: "/heart", label: "Srdíčko", Icon: HeartOutlineIcon },
  { href: "/memories", label: "Vzpomínky", Icon: PhotoIcon },
  { href: "/planner", label: "Rande", Icon: CalendarHeartIcon },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Hlavní navigace"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-white/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 px-1">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold transition-colors ${
                  active ? "text-rose" : "text-[#8E8E93]"
                }`}
              >
                <Icon size={25} strokeWidth={active ? 2.1 : 1.7} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
