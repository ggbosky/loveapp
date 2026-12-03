import { addMonthsClamped, parseISODate, type RelationshipStats } from "@/lib/dates";
import { formatDate, monthLabel, zaDni } from "@/lib/format";
import { CheckIcon } from "@/components/Icons";

type Props = { stats: RelationshipStats; startDate: string };

export function MonthTimeline({ stats, startDate }: Props) {
  const start = parseISODate(startDate);
  if (!start) return null;

  // Vždy alespoň první rok; pak po celých řádcích, aby byla vidět i blízká budoucnost.
  const total = Math.max(12, Math.ceil((stats.fullMonths + 3) / 3) * 3);
  const months = Array.from({ length: total }, (_, i) => i + 1);

  return (
    <section className="mt-10 animate-rise [animation-delay:120ms]" aria-labelledby="timeline-title">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <p className="eyebrow">Our months</p>
          <h2 id="timeline-title" className="mt-1 text-[1.625rem] leading-tight">
            Naše společné měsíce
          </h2>
        </div>
        <p className="pb-1 text-sm text-muted tabular-nums">
          {stats.fullMonths}/{total}
        </p>
      </div>

      <ol className="grid grid-cols-3 gap-2.5">
        {months.map((n) => {
          const date = addMonthsClamped(start, n);
          const achieved = stats.started && n <= stats.fullMonths;
          const current = stats.started && n === stats.nextMonthNumber;
          const fresh = achieved && n === stats.fullMonths && stats.extraDays <= 6;
          const isYear = n % 12 === 0;

          let tone = "border-line bg-card/50 text-muted/80";
          if (achieved) tone = "border-burgundy bg-burgundy text-bg shadow-[var(--shadow-lift)]";
          else if (current) tone = "border-gold bg-blush/60 text-ink ring-4 ring-gold/15";

          return (
            <li
              key={n}
              className={`relative flex min-h-[88px] flex-col justify-between rounded-2xl border p-3 transition-colors ${tone}`}
              aria-current={current ? "step" : undefined}
            >
              <div className="flex items-start justify-between gap-1">
                <span className={`font-serif leading-tight ${isYear ? "text-lg italic" : "text-[1.0625rem]"}`}>
                  {monthLabel(n)}
                </span>
                {achieved && (
                  <span className="relative grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-burgundy-dark">
                    <CheckIcon size={12} strokeWidth={2.4} />
                    {fresh && <span aria-hidden className="absolute -inset-1 rounded-full border border-gold animate-shimmer" />}
                  </span>
                )}
              </div>
              <span
                className={`text-[0.6875rem] tabular-nums ${achieved ? "text-bg/75" : current ? "font-semibold text-burgundy" : ""}`}
              >
                {current && stats.daysToNextMonth > 0 ? zaDni(stats.daysToNextMonth) : formatDate(date)}
              </span>
              <span className="sr-only">{achieved ? "dosaženo" : current ? "právě probíhá" : "v budoucnu"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
