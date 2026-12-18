import { ImageResponse } from "next/og";

export const alt = "Apexgrowth. Build. Engage. Grow.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#0b0b0c",
          color: "#f5f5f5",
        }}
      >
        <svg width="96" height="96" viewBox="0 0 32 32">
          <path d="M16 3 29 28h-7.5L16 16.5 10.5 28H3L16 3Z" fill="#f5f5f5" />
        </svg>
        <div style={{ display: "flex", fontSize: 96, fontWeight: 700, marginTop: 32 }}>
          Apexgrowth
        </div>
        <div style={{ display: "flex", fontSize: 40, color: "#9a9aa0", marginTop: 12 }}>
          Build. Engage. Grow.
        </div>
      </div>
    ),
    { ...size }
  );
}