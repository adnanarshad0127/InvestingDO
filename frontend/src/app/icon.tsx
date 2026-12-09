import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// Generated from the brand colours so it follows the site automatically. Replace with your own logo file when you have one.
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#132720", borderRadius: 14, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 5, padding: 12 }}>
        <div style={{ width: 9, height: 18, background: "#26c48c", borderRadius: 2 }} />
        <div style={{ width: 9, height: 30, background: "#26c48c", borderRadius: 2, opacity: 0.85 }} />
        <div style={{ width: 9, height: 24, background: "#26c48c", borderRadius: 2, opacity: 0.65 }} />
      </div>
    ),
    size,
  );
}
