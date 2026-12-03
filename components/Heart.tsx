import { useId } from "react";

type HeartProps = { size?: number; className?: string; beating?: boolean; halo?: boolean };

export const HEART_PATH =
  "M60 106C60 106 6 74 6 37 6 18 20 5 37 5 47.5 5 55.5 10.5 60 19 64.5 10.5 72.5 5 83 5 100 5 114 18 114 37 114 74 60 106 60 106Z";

/** Červené lesklé srdce ve stylu iOS, volitelně jemně "tluče". */
export function Heart({ size = 132, className = "", beating = true, halo = true }: HeartProps) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`relative grid place-items-center ${className}`} style={{ width: size * 1.6, height: size * 1.6 }}>
      {halo && (
        <>
          <span aria-hidden className="absolute rounded-full bg-rose/20 animate-halo" style={{ width: size, height: size }} />
          <span
            aria-hidden
            className="absolute rounded-full bg-rose/15 animate-halo [animation-delay:1.9s]"
            style={{ width: size, height: size }}
          />
        </>
      )}
      <svg
        viewBox="0 0 120 112"
        width={size}
        height={size * 0.93}
        className={`relative drop-shadow-[0_12px_22px_rgba(220,20,50,0.35)] ${beating ? "animate-breathe" : ""}`}
        role="img"
        aria-label="Srdce"
      >
        <defs>
          <radialGradient id={`fill-${id}`} cx="0.35" cy="0.3" r="0.85">
            <stop offset="0" stopColor="#FF6A6F" />
            <stop offset="0.55" stopColor="#F5212F" />
            <stop offset="1" stopColor="#C90F24" />
          </radialGradient>
          <linearGradient id={`shine-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={HEART_PATH} fill={`url(#fill-${id})`} />
        <ellipse cx="34" cy="26" rx="16" ry="10" transform="rotate(-28 34 26)" fill={`url(#shine-${id})`} />
      </svg>
    </div>
  );
}

/** Malé plné srdce pro ikony a osu měsíců. */
export function MiniHeart({ size = 18, filled = true, className = "" }: { size?: number; filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 120 112" width={size} height={size * 0.93} aria-hidden className={className}>
      <path
        d={HEART_PATH}
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 10}
      />
    </svg>
  );
}
