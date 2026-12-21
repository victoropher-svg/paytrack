import { ImageResponse } from "next/og";

export const alt = "PayTrack: know what's yours to spend";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        color: "#fff",
        background: "linear-gradient(135deg, #0b1e73 0%, #1f45d6 55%, #4e86ff 100%)",
      }}
    >
      <svg width="110" height="110" viewBox="0 0 24 24">
        <path d="M2 22A20 20 0 0 1 22 2v7A13 13 0 0 0 9 22Z" fill="#fff" />
        <circle cx="17.5" cy="17.5" r="4" fill="#9fe0ff" />
      </svg>
      <div style={{ display: "flex", fontSize: 100, lineHeight: 1, letterSpacing: "-0.05em", maxWidth: 900 }}>
        Know what&apos;s yours to spend
      </div>
    </div>,
    size,
  );
}
