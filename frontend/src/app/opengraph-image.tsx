import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_NAME_PARTS, SITE_TAGLINE } from "@/lib/site-config";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The share card shown when a link is posted on social media. Built from the site name, so renaming the site updates it.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#132720", color: "white", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90 }}>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 800 }}>
          <span style={{ color: "#26c48c" }}>{SITE_NAME_PARTS[0]}</span>
          <span>{SITE_NAME_PARTS[1]}</span>
        </div>
        <div style={{ marginTop: 28, fontSize: 40, color: "rgba(255,255,255,0.78)", maxWidth: 900, lineHeight: 1.3 }}>{SITE_TAGLINE}</div>
        <div style={{ marginTop: 56, display: "flex", gap: 14 }}>
          <div style={{ width: 120, height: 8, background: "#26c48c", borderRadius: 4 }} />
          <div style={{ width: 60, height: 8, background: "#16674b", borderRadius: 4 }} />
        </div>
      </div>
    ),
    size,
  );
}
