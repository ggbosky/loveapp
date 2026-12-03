import { useId } from "react";

type HeartProps = { size?: number; className?: string; breathing?: boolean };

const HEART_PATH =
  "M60 104C60 104 8 73 8 37 8 19 21.5 7 37.5 7 47.5 7 55.5 12.5 60 20.5 64.5 12.5 72.5 7 82.5 7 98.5 7 112 19 112 37 112 73 60 104 60 104Z";

/** Jemně "dýchající" srdce s měkkou zlatou aurou. */
export function Heart({ size = 132, className = "", breathing = true }: HeartProps) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`relative grid place-items-center ${className}`} style={{ width: size * 1.6, height: size * 1.6 }}>
      {breathing && (
        <>
          <span
            aria-hidden
            className="absolute rounded-full border border-gold/50 animate-halo"
            style={{ width: size * 1.05, height: size * 1.05 }}
          />
          <span
            aria-hidden
            className="absolute rounded-full border border-gold/30 animate-halo [animation-delay:1.6s]"
            style={{ width: size * 1.05, height: size * 1.05 }}
          />
        </>
      )}
      <span
        aria-hidden
        className="absolute rounded-full bg-blush/70 blur-2xl"
        style={{ width: size * 1.1, height: size * 1.1 }}
      />
      <svg
        viewBox="0 0 120 112"
        width={size}
        height={size * 0.93}
        className={`relative drop-shadow-[0_14px_24px_rgba(110,38,52,0.25)] ${breathing ? "animate-breathe" : ""}`}
        role="img"
        aria-label="Srdce"
      >
        <defs>
          <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#84313F" />
            <stop offset="1" stopColor="#6E2634" />
          </linearGradient>
        </defs>
        <path d={HEART_PATH} fill={`url(#fill-${id})`} />
        <path d="M30 22c-7 1.5-12 7.5-12 15" stroke="#C69C6D" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85" />
      </svg>
    </div>
  );
}
