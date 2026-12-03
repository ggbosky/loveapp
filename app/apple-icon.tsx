import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FDE6EC" }}>
        <svg width="120" height="112" viewBox="0 0 120 112">
          <path
            d="M60 106C60 106 6 74 6 37 6 18 20 5 37 5 47.5 5 55.5 10.5 60 19 64.5 10.5 72.5 5 83 5 100 5 114 18 114 37 114 74 60 106 60 106Z"
            fill="#F5212F"
          />
          <ellipse cx="34" cy="26" rx="16" ry="10" transform="rotate(-28 34 26)" fill="#ffffff" fillOpacity="0.45" />
        </svg>
      </div>
    ),
    size,
  );
}
