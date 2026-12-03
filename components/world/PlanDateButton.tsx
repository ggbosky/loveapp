import Link from "next/link";
import { ChevronRightIcon, CalendarHeartIcon } from "@/components/Icons";

/** Velké výrazné tlačítko do Date Planneru. */
export function PlanDateButton() {
  return (
    <Link
      href="/planner"
      className="group relative mt-4 flex min-h-[92px] items-center gap-4 overflow-hidden rounded-[1.625rem] bg-gradient-to-br from-[#FF5F7E] to-rose px-5 py-5 text-white shadow-[var(--shadow-lift)] transition-transform active:scale-[0.98] animate-rise [animation-delay:60ms]"
    >
      <span aria-hidden className="absolute -top-10 -right-8 h-36 w-36 rounded-full bg-white/10" />
      <span aria-hidden className="absolute -bottom-14 right-16 h-28 w-28 rounded-full bg-white/10" />
      <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-rose">
        <CalendarHeartIcon size={28} strokeWidth={1.9} />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block font-display text-[1.3125rem] leading-tight font-extrabold">Naplánovat další rande</span>
        <span className="mt-0.5 block text-[0.9375rem] text-white/85">Pár klepnutí a je to</span>
      </span>
      <ChevronRightIcon size={24} className="relative shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
