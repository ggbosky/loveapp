import { addMonthsClamped, parseISODate, type RelationshipStats } from "@/lib/dates";
import { formatDate, zaDni } from "@/lib/format";
import { MiniHeart } from "@/components/Heart";

type Props = { stats: RelationshipStats; startDate: string };

export function MonthTimeline({ stats, startDate }: Props) {
  const start = parseISODate(startDate);
  if (!start) return null;

  const total = Math.max(12, Math.ceil((stats.fullMonths + 4) / 4) * 4);
  const months = Array.from({ length: total }, (_, i) => i + 1);

  return (
    <section className="mt-8 animate-rise [animation-delay:120ms]" aria-labelledby="timeline-title">
      <div className="mb-3 flex items-end justify-between px-1">
        <h2 id="timeline-title" className="text-[1.375rem]">
          Naše měsíce
        </h2>
        <p className="text-sm font-semibold text-muted tabular-nums">
          {stats.fullMonths} z {total}
        </p>
      </div>

      <ol className="card grid grid-cols-4 gap-y-4 px-3 py-5">
        {months.map((n) => {
          const date = addMonthsClamped(start, n);
          const achieved = stats.started && n <= stats.fullMonths;
          const current = stats.started && n === stats.nextMonthNumber;
          const isYear = n % 12 === 0;

          return (
            <li key={n} className="flex flex-col items-center text-center" aria-current={current ? "step" : undefined}>
              <span
                className={`relative grid h-12 w-12 place-items-center rounded-full ${
                  achieved ? "bg-petal" : current ? "bg-white ring-2 ring-rose" : "bg-surface"
                }`}
              >
                <MiniHeart
                  size={isYear ? 26 : 22}
                  filled={achieved}
                  className={achieved ? "text-heart animate-pop" : current ? "text-rose" : "text-line"}
                />
              </span>
              <span className={`mt-1.5 font-display text-[0.8125rem] font-bold ${achieved || current ? "text-ink" : "text-muted/70"}`}>
                {isYear ? `${n / 12}. rok` : `${n}. měsíc`}
              </span>
              <span className={`text-[0.6875rem] tabular-nums ${current ? "font-semibold text-rose-ink" : "text-muted/80"}`}>
                {current && stats.daysToNextMonth > 0 ? zaDni(stats.daysToNextMonth) : formatDate(date).replace(/ \d{4}$/, "")}
              </span>
              <span className="sr-only">{achieved ? "dosaženo" : current ? "právě probíhá" : "v budoucnu"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
