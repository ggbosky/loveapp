import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const HEART = "M60 108C51 100.5 4 70 4 36.5 4 16.5 18 4 35.5 4 46.5 4 55 10 60 19 65 10 73.5 4 84.5 4 102 4 116 16.5 116 36.5 116 70 69 100.5 60 108Z";

/** Ikona na plochu iPhonu: lesklé červené srdce na růžovém pozadí. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FDE6EC" }}>
        <svg width="132" height="123" viewBox="0 0 120 112">
          <defs>
            <radialGradient id="f" cx="0.5" cy="0.42" r="0.62">
              <stop offset="0" stopColor="#FF4A3D" />
              <stop offset="0.55" stopColor="#F01E1E" />
              <stop offset="0.88" stopColor="#D2101A" />
              <stop offset="1" stopColor="#B80C16" />
            </radialGradient>
          </defs>
          <path d={HEART} fill="url(#f)" />
          <ellipse cx="37" cy="23" rx="24" ry="13" transform="rotate(-18 37 23)" fill="#ffffff" fillOpacity="0.35" />
          <ellipse cx="85" cy="20" rx="17" ry="8.5" transform="rotate(14 85 20)" fill="#ffffff" fillOpacity="0.2" />
        </svg>
      </div>
    ),
    size,
  );
}
