import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#132720", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 14, padding: 36 }}>
        <div style={{ width: 24, height: 50, background: "#26c48c", borderRadius: 5 }} />
        <div style={{ width: 24, height: 84, background: "#26c48c", borderRadius: 5, opacity: 0.85 }} />
        <div style={{ width: 24, height: 66, background: "#26c48c", borderRadius: 5, opacity: 0.65 }} />
      </div>
    ),
    size,
  );
}
