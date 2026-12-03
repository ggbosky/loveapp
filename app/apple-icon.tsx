import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FAF6F0" }}>
        <svg width="112" height="112" viewBox="0 0 64 64">
          <path d="M32 50s-17-10.2-17-22.4C15 21.2 19.6 17 25 17c3.2 0 5.6 1.6 7 3.9 1.4-2.3 3.8-3.9 7-3.9 5.4 0 10 4.2 10 10.6C49 39.8 32 50 32 50z" fill="#6E2634" />
          <path d="M24.5 22.5c-2.6.4-4.5 2.6-4.5 5.4" stroke="#C69C6D" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    ),
    size,
  );
}
