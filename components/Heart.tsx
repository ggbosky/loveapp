import { useId } from "react";

type HeartProps = { size?: number; className?: string; beating?: boolean; halo?: boolean };

/** Tvar srdce (viewBox 0 0 120 112) – plné, kulaté laloky jako u iOS emoji. */
export const HEART_PATH =
  "M60 108C51 100.5 4 70 4 36.5 4 16.5 18 4 35.5 4 46.5 4 55 10 60 19 65 10 73.5 4 84.5 4 102 4 116 16.5 116 36.5 116 70 69 100.5 60 108Z";

/** Lesklé červené srdce ve stylu iOS emoji (SVG, ostré v každé velikosti). */
export function HeartGlyph({ size = 132, className = "" }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 120 112" width={size} height={size * 0.933} className={className} role="img" aria-label="Srdce">
      <defs>
        <radialGradient id={`f${id}`} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#FF4A3D" />
          <stop offset="0.55" stopColor="#F01E1E" />
          <stop offset="0.88" stopColor="#D2101A" />
          <stop offset="1" stopColor="#B80C16" />
        </radialGradient>
        <radialGradient id={`l${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={HEART_PATH} fill={`url(#f${id})`} />
      <path d={HEART_PATH} fill="none" stroke="#A50A14" strokeOpacity="0.35" strokeWidth="1.5" />
      <ellipse cx="37" cy="23" rx="24" ry="13" transform="rotate(-18 37 23)" fill={`url(#l${id})`} opacity="0.75" />
      <ellipse cx="85" cy="20" rx="17" ry="8.5" transform="rotate(14 85 20)" fill={`url(#l${id})`} opacity="0.45" />
    </svg>
  );
}

/** Srdce na úvodní obrazovce – jemně "tluče", kolem se rozplývá růžová aura. */
export function Heart({ size = 132, className = "", beating = true, halo = true }: HeartProps) {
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
      <HeartGlyph
        size={size}
        className={`relative drop-shadow-[0_12px_22px_rgba(200,15,30,0.3)] ${beating ? "animate-breathe" : ""}`}
      />
    </div>
  );
}

/** Malé jednobarevné srdce pro ikony a osu měsíců. */
export function MiniHeart({ size = 18, filled = true, className = "" }: { size?: number; filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 120 112" width={size} height={size * 0.933} aria-hidden className={className}>
      <path d={HEART_PATH} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 0 : 10} />
    </svg>
  );
}
