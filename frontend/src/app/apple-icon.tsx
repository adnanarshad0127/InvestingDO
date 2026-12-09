import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// The home-screen icon on iPhones and iPads: the Investing Do mark (white candle, green D) on the brand's dark green.
// Same artwork as app/icon.svg; iOS rounds the corners itself, so the square is filled edge to edge.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <svg width="180" height="180" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" fill="#132720" />
        <g transform="translate(1.945 5.588) scale(0.91077)">
          <rect x="11.5" y="3" width="7" height="52" rx="1.4" fill="#ffffff" />
          <rect x="8" y="14" width="14" height="36" rx="2.4" fill="#ffffff" />
          <path d="M26 14 H40 A18 18 0 0 1 40 50 H26 V40 H40 A8 8 0 0 0 40 24 H26 Z" fill="#26c48c" />
        </g>
      </svg>
    ),
    size,
  );
}
