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
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg width="104" height="104" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
            <rect width="64" height="64" rx="14" fill="#1d3a30" />
            <g transform="translate(1.945 5.588) scale(0.91077)">
              <rect x="11.5" y="3" width="7" height="52" rx="1.4" fill="#ffffff" />
              <rect x="8" y="14" width="14" height="36" rx="2.4" fill="#ffffff" />
              <path d="M26 14 H40 A18 18 0 0 1 40 50 H26 V40 H40 A8 8 0 0 0 40 24 H26 Z" fill="#26c48c" />
            </g>
          </svg>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, gap: 22 }}>
            <span style={{ color: "#26c48c" }}>{SITE_NAME_PARTS[0]}</span>
            <span>{SITE_NAME_PARTS[1]}</span>
          </div>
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
