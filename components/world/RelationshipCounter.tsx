import { type RelationshipStats } from "@/lib/dates";
import { dny, formatDate, mesice, monthLabel, zaDni } from "@/lib/format";

type Props = { stats: RelationshipStats; startDate: string };

export function RelationshipCounter({ stats, startDate }: Props) {
  if (!stats.started) {
    const days = stats.daysToNextMonth;
    return (
      <section className="card animate-rise p-6 text-center" aria-label="Počítadlo">
        <p className="eyebrow">Náš začátek</p>
        <p className="mt-3 font-serif text-3xl">Začínáme {zaDni(days)}</p>
        <p className="mt-2 text-sm text-muted tabular-nums">{formatDate(startDate)}</p>
      </section>
    );
  }

  const nextLabel =
    stats.daysToNextMonth === 0
      ? "Dnes slavíme"
      : `Další společný měsíc ${zaDni(stats.daysToNextMonth)}`;

  return (
    <section className="card animate-rise overflow-hidden" aria-label="Kolik jsme spolu">
      <div className="px-6 pt-6 pb-5">
        <p className="eyebrow">Spolu už</p>
        <div className="mt-2 flex items-baseline gap-2.5">
          <span className="font-sans text-[4.25rem] leading-none font-light tracking-tight text-ink tabular-nums">
            {stats.daysTogether}
          </span>
          <span className="font-serif text-2xl text-muted italic">{dny(stats.daysTogether)}</span>
        </div>
        <p className="mt-3 text-[0.9375rem] text-muted tabular-nums">
          {stats.fullMonths} {mesice(stats.fullMonths)} a {stats.extraDays} {dny(stats.extraDays)}
        </p>
      </div>

      <dl className="grid grid-cols-2 border-y border-line bg-surface/50">
        <div className="border-r border-line px-6 py-4">
          <dt className="text-xs text-muted">Celé měsíce</dt>
          <dd className="mt-0.5 text-2xl font-medium tabular-nums">{stats.fullMonths}</dd>
        </div>
        <div className="px-6 py-4">
          <dt className="text-xs text-muted">Začátek vztahu</dt>
          <dd className="mt-1.5 text-[0.9375rem] font-medium tabular-nums">{formatDate(startDate)}</dd>
        </div>
      </dl>

      <div className="px-6 pt-4 pb-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[0.9375rem] font-semibold text-burgundy">{nextLabel}</p>
          <p className="shrink-0 text-xs text-muted tabular-nums">{Math.round(stats.monthProgress * 100)} %</p>
        </div>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(stats.monthProgress * 100)}
          aria-label="Postup k dalšímu společnému měsíci"
        >
          <div
            className="h-full rounded-full bg-gold transition-[width] duration-1000 ease-out"
            style={{ width: `${Math.max(3, stats.monthProgress * 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted tabular-nums">
          {monthLabel(stats.nextMonthNumber)} · {formatDate(stats.nextMonthiversary)}
        </p>
      </div>
    </section>
  );
}
