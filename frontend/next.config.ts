import type { NextConfig } from "next";

// "localhost" can resolve to IPv6 on Windows and then fail; use IPv4 explicitly.
const API = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace("localhost", "127.0.0.1").replace(/\/$/, "");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // No Content-Security-Policy yet: the TradingView widgets load scripts from other origins,
  // so a policy has to be tested in a real browser first (WEBSITE_GUIDE.md, section 14).
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/webp"] },
  async rewrites() {
    return [
      // Browser calls go through the site's own address so the login cookie works on localhost and live alike.
      { source: "/api-proxy/:path*", destination: `${API}/api/:path*` },
      // Apply buttons: count the click, then redirect to the referral link.
      { source: "/go/:slug", destination: `${API}/api/go/:slug` },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
