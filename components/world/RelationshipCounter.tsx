import { type RelationshipStats } from "@/lib/dates";
import { dny, formatDate, mesice } from "@/lib/format";
import { MiniHeart } from "@/components/Heart";

type Props = { stats: RelationshipStats; startDate: string };

/** Kroužek jako v aplikaci Aktivita – postup k dalšímu společnému měsíci. */
function ProgressRing({ progress, days }: { progress: number; days: number }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[118px] w-[118px] shrink-0">
      <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="55" cy="55" r={r} fill="none" stroke="#FFE1E8" strokeWidth="11" />
        <circle
          cx="55"
          cy="55"
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0.03, progress))}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF6B8B" />
            <stop offset="1" stopColor="#FF2D55" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {days === 0 ? (
          <MiniHeart size={30} className="text-heart animate-breathe" />
        ) : (
          <>
            <span className="font-display text-[1.75rem] leading-none font-extrabold tabular-nums">{days}</span>
            <span className="mt-0.5 text-xs font-semibold text-muted">{dny(days)}</span>
          </>
        )}
      </div>
    </div>
  );
}

export function RelationshipCounter({ stats, startDate }: Props) {
  if (!stats.started) {
    return (
      <section className="card animate-rise p-6 text-center" aria-label="Počítadlo">
        <p className="eyebrow">Náš začátek</p>
        <p className="mt-2 font-display text-3xl font-bold">
          Začínáme za <span className="tabular-nums">{stats.daysToNextMonth}</span> {dny(stats.daysToNextMonth)}
        </p>
        <p className="mt-2 text-sm text-muted tabular-nums">{formatDate(startDate)}</p>
      </section>
    );
  }

  return (
    <section className="card animate-rise p-5" aria-label="Kolik jsme spolu">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Spolu od <span className="tabular-nums">{formatDate(startDate)}</span></p>
          <p className="mt-1 font-display leading-none">
            <span className="text-[3.75rem] font-extrabold tracking-tight tabular-nums">{stats.daysTogether}</span>
            <span className="ml-1.5 text-2xl font-bold text-rose">{dny(stats.daysTogether)}</span>
          </p>
          <p className="mt-2 text-[0.9375rem] font-medium text-muted tabular-nums">
            {stats.fullMonths} {mesice(stats.fullMonths)} a {stats.extraDays} {dny(stats.extraDays)}
          </p>
        </div>
        <ProgressRing progress={stats.monthProgress} days={stats.daysToNextMonth} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 text-sm">
        <span className="font-semibold whitespace-nowrap text-rose-ink">
          {stats.daysToNextMonth === 0
            ? "Dnes slavíme!"
            : stats.nextMonthNumber % 12 === 0
              ? `Do ${stats.nextMonthNumber / 12}. výročí`
              : `Do ${stats.nextMonthNumber}. měsíce`}
        </span>
        <span className="whitespace-nowrap text-muted tabular-nums">{formatDate(stats.nextMonthiversary)}</span>
      </div>
    </section>
  );
}
