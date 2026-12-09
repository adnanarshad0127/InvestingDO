import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { PREVIEW_HOST_PATTERN, checkBaseUrl, isEnforced } from "./src/lib/base-url-rule";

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

/** Escapes a host name for use inside the regular expression of a redirect or header rule. */
const escapeHost = (host: string) => host.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default function config(phase: string): NextConfig {
  // --- The public address (SEO) -------------------------------------------------------------------------------------
  // Canonical links, the sitemap, share cards and structured data are all built from NEXT_PUBLIC_SITE_URL.
  // A production build stops here when it is missing or is a test address. `SEO_STRICT=1` applies the same rule to any
  // build or `next dev` (for example a staging build); `SEO_STRICT=0` skips it (a local test build: `npm run build:local`).
  const checked = checkBaseUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (isEnforced(phase === PHASE_PRODUCTION_BUILD) && !checked.ok) {
    throw new Error(
      [
        "",
        "  SEO check stopped this build.",
        `  ${checked.reason}`,
        "",
        "  Set NEXT_PUBLIC_SITE_URL to the real public address of the site, for example https://www.your-real-domain.com",
        "  (no path, no trailing slash) in the hosting provider's environment variables, then build again.",
        "  For a test build on your own computer use: npm run build:local",
        "",
      ].join("\n"),
    );
  }

  // The one real host. Everything below only applies when the address is valid, so `next dev` on localhost is untouched.
  const publicHost = checked.ok ? checked.host : null;
  const otherHost = publicHost ? (publicHost.startsWith("www.") ? publicHost.slice(4) : `www.${publicHost}`) : null;

  return {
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
    async redirects() {
      if (!checked.ok || !otherHost) return [];
      return [
        // One host only: the www / non-www twin of the real address is sent to it with a permanent (308) redirect.
        { source: "/:path*", has: [{ type: "host", value: escapeHost(otherHost) }], destination: `${checked.url}/:path*`, permanent: true },
        // Always https: a request that arrived over plain http (the host's proxy says so in x-forwarded-proto) goes to https.
        { source: "/:path*", has: [{ type: "header", key: "x-forwarded-proto", value: "http" }], destination: `${checked.url}/:path*`, permanent: true },
      ];
    },
    async headers() {
      return [
        { source: "/:path*", headers: securityHeaders },
        // Pages served from a hosting provider's default address (name.vercel.app, name.up.railway.app ...) must never be
        // indexed: they would compete with the real domain as a duplicate of the whole site.
        {
          source: "/:path*",
          has: [{ type: "host", value: PREVIEW_HOST_PATTERN }],
          headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
        },
        // Pictures change rarely but are replaced by hand: a week of caching, then a quiet refresh in the background.
        {
          source: "/images/:path*",
          headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
        },
      ];
    },
  };
}
