/**
 * The rule for the site's public address (NEXT_PUBLIC_SITE_URL). Kept free of imports and path aliases because
 * next.config.ts loads it at build time, before the app's own code is compiled.
 *
 * Why it exists: canonical links, the sitemap, Open Graph links and structured data are all built from this one value.
 * If it is missing or points at a test address, every page tells Google that its "real" home is somewhere that will
 * never rank, so a production build refuses to continue instead of publishing that quietly.
 */

/** Hosts that are never a real public address. A host matches when it equals the entry or ends with ".<entry>". */
const BLOCKED_HOSTS = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "vercel.app",
  "up.railway.app",
  "railway.app",
  "onrender.com",
  "netlify.app",
  "pages.dev",
  "fly.dev",
  "herokuapp.com",
  "ngrok.io",
  "ngrok-free.app",
  "invalid",
  "test",
  "local",
  "localdomain",
  "example",
  "example.com",
  "example.org",
  "example.net",
];

/** Words that mean "fill me in". Any host containing one of these is still a placeholder. */
const PLACEHOLDER_WORDS = ["your-domain", "yourdomain", "your-site", "yoursite", "yourbrand", "your-brand", "placeholder", "changeme", "change-me", "replace-me", "todo"];

export type BaseUrlCheck = { ok: true; url: string; host: string } | { ok: false; reason: string };

/** Checks one address. Returns the clean address (no trailing slash) or the reason it cannot be used. */
export function checkBaseUrl(raw: string | undefined | null): BaseUrlCheck {
  const value = (raw ?? "").trim();
  if (!value) return { ok: false, reason: "NEXT_PUBLIC_SITE_URL is not set." };

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") is not a valid address. Use the full form, for example https://www.your-real-domain.com.` };
  }

  if (url.protocol !== "https:") return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") must start with https://.` };
  if (url.pathname !== "/" || url.search || url.hash) return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") must be the bare address with no path, query or #.` };
  if (url.username || url.password || url.port) return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") must not contain a login or a port.` };

  const host = url.hostname.toLowerCase();
  if (host.startsWith("[") || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") is an IP address, not a domain name.` };
  if (!host.includes(".")) return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") has no domain extension.` };

  for (const blocked of BLOCKED_HOSTS) {
    if (host === blocked || host.endsWith(`.${blocked}`)) {
      return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") is a test or hosting-provider address (${blocked}), not the real domain.` };
    }
  }
  for (const word of PLACEHOLDER_WORDS) {
    if (host.includes(word)) return { ok: false, reason: `NEXT_PUBLIC_SITE_URL ("${value}") still looks like a placeholder ("${word}").` };
  }

  return { ok: true, url: `${url.protocol}//${host}`, host };
}

/**
 * Whether the rule is enforced for this build.
 *  SEO_STRICT=1  enforce everywhere (a staging build, a CI job, `next dev`).
 *  SEO_STRICT=0  never enforce (a local test build on your own computer).
 *  otherwise     enforce for production builds only.
 */
export function isEnforced(isProductionBuild: boolean, strict: string | undefined = process.env.SEO_STRICT): boolean {
  if (strict === "1" || strict === "true") return true;
  if (strict === "0" || strict === "false") return false;
  return isProductionBuild;
}

/** Hosts that belong to a hosting provider's default domain. Pages served there must never be indexed. */
export const PREVIEW_HOST_PATTERN = "(?:.+\\.)?(?:vercel\\.app|up\\.railway\\.app|railway\\.app|onrender\\.com|netlify\\.app|pages\\.dev|fly\\.dev|herokuapp\\.com)";
