#!/usr/bin/env node
/**
 * SEO check. Fetches the pages the way a search engine does (Googlebot user agent, redirects NOT followed)
 * and verifies what is in the server HTML. No dependencies; needs Node 18 or newer.
 *
 *   1. Start the site (backend + `npm run build && npm start`), built with the real NEXT_PUBLIC_SITE_URL.
 *   2. node scripts/seo-check.mjs                       # checks http://127.0.0.1:3000
 *      node scripts/seo-check.mjs --origin https://www.your-domain.com     # checks the live site
 *      node scripts/seo-check.mjs --json seo-report.json                   # also writes every fact it read
 *
 * Every URL in /sitemap.xml must: answer 200, not be noindex, have a canonical equal to its own URL, one <h1>,
 * no heading jumps, a 45-60 character title, a 130-160 character description, valid JSON-LD, Open Graph and Twitter
 * tags and an alt on every image; titles and descriptions must be unique across pages.
 * It also checks that the noindex pages are noindex, that the redirects are 308 to the right place and that
 * the robots.txt does not block anything that carries a noindex tag.
 *
 * Exit code 0 = everything passed, 1 = at least one failure. Warnings never fail the run.
 */
import http from "node:http";
import https from "node:https";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const ORIGIN = (arg("--origin", process.env.SEO_CHECK_ORIGIN ?? "http://127.0.0.1:3000")).replace(/\/$/, "");
const JSON_OUT = arg("--json", "");
const UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const TITLE_MIN = 45, TITLE_MAX = 60, DESC_MIN = 130, DESC_MAX = 160;

/** Pages that must exist and must NOT be indexed (noindex tag, or a redirect to a noindex page). */
const NOINDEX_PAGES = ["/login", "/signup", "/news", "/analysis", "/admin"];

const failures = [];
const warnings = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

/** One GET without following redirects. `headers` can override Host / X-Forwarded-Proto. */
function rawGet(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const lib = u.protocol === "https:" ? https : http;
    const req = lib.request(
      { hostname: u.hostname, port: u.port || (u.protocol === "https:" ? 443 : 80), path: u.pathname + u.search, method: "GET", headers: { "user-agent": UA, accept: "text/html,*/*", ...headers } },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString("utf8") }));
      },
    );
    req.setTimeout(30000, () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end();
  });
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ");
const stripTags = (s) => decode(s.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return m ? decode(m[1] ?? m[2] ?? "") : null;
};
const hasAttr = (tag, name) => new RegExp(`\\s${name}(?=[\\s=>/])`, "i").test(tag);

/** Reads the facts that matter out of the server HTML. */
function parse(html) {
  const ld = [];
  html = html.replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi, (_, body) => {
    ld.push(body);
    return "";
  });
  const clean = html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<style\b[\s\S]*?<\/style>/gi, "").replace(/<!--[\s\S]*?-->/g, "");

  const metas = [...clean.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const meta = (key) => {
    const found = metas.find((t) => attr(t, "name") === key || attr(t, "property") === key);
    return found ? attr(found, "content") : null;
  };
  const metaAll = (key) => metas.filter((t) => attr(t, "name") === key || attr(t, "property") === key).map((t) => attr(t, "content"));
  const links = [...clean.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const canonicals = links.filter((t) => attr(t, "rel") === "canonical").map((t) => attr(t, "href"));
  const title = (clean.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [])[1];

  const headings = [...clean.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({ level: Number(m[1]), text: stripTags(m[2]) }));
  const imgs = [...clean.matchAll(/<img\b[^>]*>/gi)].map((m) => ({
    src: attr(m[0], "src") ?? "",
    alt: attr(m[0], "alt"),
    width: attr(m[0], "width"),
    height: attr(m[0], "height"),
    fill: attr(m[0], "data-nimg") === "fill",
    loading: attr(m[0], "loading"),
    hidden: attr(m[0], "aria-hidden") === "true" || attr(m[0], "role") === "presentation",
  }));
  const anchors = [...clean.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => {
    const open = `<a ${m[1]}>`;
    // A link that holds only a picture is named by the picture's alt text.
    const imgAlt = [...m[2].matchAll(/<img\b[^>]*>/gi)].map((i) => attr(i[0], "alt") ?? "").filter(Boolean).join(" ");
    return { href: attr(open, "href") ?? "", rel: attr(open, "rel") ?? "", target: attr(open, "target") ?? "", aria: attr(open, "aria-label"), text: stripTags(m[2]) || imgAlt };
  });
  const navs = [...clean.matchAll(/<nav\b[^>]*>/gi)].map((m) => ({ label: attr(m[0], "aria-label") }));
  const count = (tag) => (clean.match(new RegExp(`<${tag}\\b`, "gi")) ?? []).length;

  return {
    title: title ? stripTags(title) : null,
    description: meta("description"),
    canonicals,
    robots: metaAll("robots"),
    googlebot: metaAll("googlebot"),
    htmlLang: (clean.match(/<html\b[^>]*>/i) ?? [""])[0] && attr((clean.match(/<html\b[^>]*>/i) ?? [""])[0], "lang"),
    viewport: meta("viewport"),
    themeColor: meta("theme-color"),
    og: Object.fromEntries(["og:title", "og:description", "og:url", "og:image", "og:type", "og:site_name", "og:locale", "og:image:width", "og:image:height", "og:image:alt"].map((k) => [k, meta(k)])),
    twitter: Object.fromEntries(["twitter:card", "twitter:title", "twitter:description", "twitter:image"].map((k) => [k, meta(k)])),
    icons: links.filter((t) => /icon|manifest/i.test(attr(t, "rel") ?? "")).map((t) => `${attr(t, "rel")}:${attr(t, "href")}`),
    headings,
    imgs,
    anchors,
    navs,
    landmarks: { main: count("main"), header: count("header"), footer: count("footer"), nav: count("nav") },
    ld,
  };
}

/** Structural checks for the JSON-LD blocks (the Google-required properties of the types this site uses). */
function checkJsonLd(where, blocks, base) {
  const types = [];
  const ids = new Set();
  if (!blocks.length) return types;
  for (const raw of blocks) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      fail(where, `JSON-LD does not parse (${e.message})`);
      continue;
    }
    if (data["@context"] !== "https://schema.org") fail(where, 'JSON-LD @context must be "https://schema.org"');
    const nodes = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
    for (const n of nodes) {
      const t = n["@type"];
      if (!t) {
        fail(where, "JSON-LD node without @type");
        continue;
      }
      const tl = Array.isArray(t) ? t : [t];
      types.push(...tl);
      if (n["@id"]) {
        if (ids.has(n["@id"])) fail(where, `JSON-LD duplicate @id ${n["@id"]}`);
        ids.add(n["@id"]);
      }
      const need = (props) => props.forEach((p) => n[p] === undefined || n[p] === "" || n[p] === null ? fail(where, `JSON-LD ${t} is missing "${p}"`) : null);
      if (tl.includes("BreadcrumbList")) {
        if (!Array.isArray(n.itemListElement) || !n.itemListElement.length) fail(where, "BreadcrumbList has no items");
        (n.itemListElement ?? []).forEach((it, i) => {
          if (it.position !== i + 1) fail(where, `BreadcrumbList position ${it.position} should be ${i + 1}`);
          if (!it.name) fail(where, "BreadcrumbList item without name");
          if (!it.item || !String(it.item).startsWith(base)) fail(where, `BreadcrumbList item ${it.item} is not on ${base}`);
        });
      } else if (tl.includes("ItemList")) {
        if (!Array.isArray(n.itemListElement) || !n.itemListElement.length) fail(where, "ItemList has no items");
      } else if (["WebPage", "CollectionPage", "AboutPage", "ContactPage"].some((x) => tl.includes(x))) {
        need(["url", "name"]);
        if (n.url && !String(n.url).startsWith(base)) fail(where, `JSON-LD ${t} url ${n.url} is not on ${base}`);
      } else if (tl.includes("Article")) {
        need(["headline", "author"]);
        if (n.image === undefined) warn(where, "Article without image");
      } else if (tl.includes("Review")) {
        need(["itemReviewed", "author"]);
      } else if (tl.includes("FAQPage")) {
        if (!Array.isArray(n.mainEntity) || !n.mainEntity.length) fail(where, "FAQPage has no questions");
        (n.mainEntity ?? []).forEach((q) => {
          if (!q.name || !q.acceptedAnswer?.text) fail(where, "FAQ question without name or answer text");
        });
      } else if (tl.includes("Organization")) {
        need(["name", "url"]);
      } else if (tl.includes("WebSite")) {
        need(["url", "name"]);
      }
      // Anything that carries a rating must be real: ratings are never invented on this site.
      if (n.aggregateRating || n.reviewRating) warn(where, "JSON-LD contains a rating: make sure it is a real, visible value");
    }
  }
  return types;
}

function evaluate(path, canonicalUrl, p, res) {
  const where = path;
  const f = { path, status: res.status };
  if (res.status !== 200) fail(where, `status ${res.status}, expected 200`);
  const xrt = String(res.headers["x-robots-tag"] ?? "");
  if (/noindex/i.test(xrt)) fail(where, `X-Robots-Tag header says noindex (${xrt})`);
  if (p.robots.concat(p.googlebot).some((r) => /noindex/i.test(r ?? ""))) fail(where, "robots meta tag says noindex");

  // Canonical
  if (p.canonicals.length !== 1) fail(where, `${p.canonicals.length} canonical tags, expected 1`);
  else if (p.canonicals[0] !== canonicalUrl) fail(where, `canonical ${p.canonicals[0]} is not its own URL ${canonicalUrl}`);

  // Title / description
  if (!p.title) fail(where, "no <title>");
  else if (p.title.length < TITLE_MIN || p.title.length > TITLE_MAX) fail(where, `title is ${p.title.length} characters (${TITLE_MIN}-${TITLE_MAX}): "${p.title}"`);
  if (!p.description) fail(where, "no meta description");
  else if (p.description.length < DESC_MIN || p.description.length > DESC_MAX) fail(where, `description is ${p.description.length} characters (${DESC_MIN}-${DESC_MAX}): "${p.description}"`);
  else if (/…$|\.\.\.$/.test(p.description)) fail(where, "description is cut off with an ellipsis");
  else if (!/[.!?]$/.test(p.description)) warn(where, "description does not end like a complete sentence");

  // Headings
  const h1s = p.headings.filter((h) => h.level === 1);
  if (h1s.length !== 1) fail(where, `${h1s.length} <h1> elements, expected 1`);
  let prev = 0;
  for (const h of p.headings) {
    if (prev && h.level > prev + 1) fail(where, `heading jump h${prev} -> h${h.level} ("${h.text.slice(0, 40)}")`);
    if (!h.text) fail(where, `empty <h${h.level}>`);
    prev = h.level;
  }
  if (p.headings.length && p.headings[0].level !== 1) fail(where, `first heading is h${p.headings[0].level}, expected h1`);

  // Landmarks
  const lm = p.landmarks;
  if (lm.main !== 1) fail(where, `${lm.main} <main> landmarks, expected 1`);
  if (lm.header < 1) fail(where, "no <header>");
  if (lm.footer < 1) fail(where, "no <footer>");
  if (p.navs.length > 1 && p.navs.some((n) => !n.label)) fail(where, "a <nav> has no aria-label");
  if (!p.htmlLang) fail(where, "<html> has no lang attribute");
  if (!p.viewport) fail(where, "no viewport meta");
  if (!p.themeColor) warn(where, "no theme-color meta");

  // Open Graph + Twitter
  for (const [k, v] of Object.entries(p.og)) {
    if (["og:title", "og:description", "og:url", "og:image", "og:type"].includes(k) && !v) fail(where, `missing ${k}`);
  }
  for (const [k, v] of Object.entries(p.twitter)) if (!v) fail(where, `missing ${k}`);
  if (p.og["og:url"] && p.og["og:url"] !== canonicalUrl) fail(where, `og:url ${p.og["og:url"]} differs from the canonical`);
  if (p.og["og:image"] && !/^https:\/\//.test(p.og["og:image"]) && /^https:/.test(canonicalUrl)) fail(where, `og:image is not an absolute https URL (${p.og["og:image"]})`);

  // Images
  for (const img of p.imgs) {
    if (img.alt === null) fail(where, `image without alt attribute (${img.src.slice(0, 70)})`);
    if (!img.fill && !(img.width && img.height)) fail(where, `image without width/height (${img.src.slice(0, 70)})`);
  }

  // Links: affiliate links carry the right rel and have unique accessible names
  // Only the site's own /go/ redirects are affiliate buttons. A link to a broker's terms page that happens to contain "/go/" is not.
  const go = p.anchors.filter((a) => a.href.startsWith("/go/"));
  const names = new Map();
  for (const a of go) {
    for (const need of ["sponsored", "nofollow", "noopener"]) if (!a.rel.split(/\s+/).includes(need)) fail(where, `affiliate link ${a.href} lacks rel="${need}"`);
    const name = (a.aria ?? a.text).trim();
    if (!name) fail(where, `affiliate link ${a.href} has no accessible name`);
    if (a.target === "_blank" && !/new tab/i.test(name)) warn(where, `affiliate link ${a.href} opens a new tab but its name does not say so ("${name}")`);
    names.set(name, (names.get(name) ?? 0) + 1);
  }
  for (const [name, n] of names) if (n > 1) warn(where, `${n} affiliate links share the accessible name "${name}"`);
  for (const a of p.anchors) {
    if (!a.href || a.href === "#") fail(where, `link with empty href ("${a.text.slice(0, 30)}")`);
    else if (!a.text && !a.aria) fail(where, `link without text or aria-label (${a.href})`);
    else if (/^(click here|here|read more|more)$/i.test(a.text)) warn(where, `non-descriptive link text "${a.text}" -> ${a.href}`);
  }

  f.title = p.title; f.titleLength = p.title?.length; f.description = p.description; f.descriptionLength = p.description?.length;
  f.canonical = p.canonicals[0]; f.h1 = h1s[0]?.text; f.headings = p.headings.map((h) => `h${h.level}`).join(" ");
  f.imgs = p.imgs.length; f.emptyAlt = p.imgs.filter((i) => i.alt === "").length; f.links = p.anchors.length; f.affiliateLinks = go.length;
  return f;
}

async function main() {
  console.log(`SEO check against ${ORIGIN}\n`);
  const sm = await rawGet(`${ORIGIN}/sitemap.xml`);
  if (sm.status !== 200) {
    console.error(`FAIL: /sitemap.xml answered ${sm.status}`);
    process.exit(1);
  }
  const locs = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  if (!locs.length) fail("/sitemap.xml", "no <loc> entries");
  const base = new URL(locs[0]).origin;
  console.log(`sitemap: ${locs.length} URLs, canonical site address ${base}`);
  if (new Set(locs).size !== locs.length) fail("/sitemap.xml", "duplicate URLs");
  const lastmods = [...sm.body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  if (lastmods.length && new Set(lastmods).size === 1 && locs.length > 5) fail("/sitemap.xml", `every <lastmod> is the same value (${lastmods[0]}); only real dates are allowed`);
  if (/localhost|127\.0\.0\.1|\.vercel\.app|\.up\.railway\.app|\.invalid|example\.(com|org|net)/i.test(base)) fail("/sitemap.xml", `canonical site address ${base} is a local or placeholder address`);

  const facts = [];
  const titles = new Map(), descs = new Map();
  for (const loc of locs) {
    const u = new URL(loc);
    if (u.origin !== base) fail(loc, "sitemap URL is on a different host");
    if (u.search) fail(loc, "sitemap URL has a query string");
    if (u.pathname.length > 1 && u.pathname.endsWith("/")) fail(loc, "sitemap URL has a trailing slash");
    const res = await rawGet(`${ORIGIN}${u.pathname}`).catch((e) => ({ status: 0, headers: {}, body: "", error: e.message }));
    const p = parse(res.body);
    const f = evaluate(u.pathname, loc, p, res);
    f.jsonLdTypes = checkJsonLd(u.pathname, p.ld, base);
    if (!p.ld.length) fail(u.pathname, "no JSON-LD");
    if (!f.jsonLdTypes.some((t) => ["WebPage", "CollectionPage", "AboutPage", "ContactPage", "Article", "Organization"].includes(t))) fail(u.pathname, "JSON-LD has no page-level node");
    if (u.pathname !== "/" && !f.jsonLdTypes.includes("BreadcrumbList")) fail(u.pathname, "JSON-LD has no BreadcrumbList");
    facts.push(f);
    if (p.title) titles.set(p.title, [...(titles.get(p.title) ?? []), u.pathname]);
    if (p.description) descs.set(p.description, [...(descs.get(p.description) ?? []), u.pathname]);
  }
  for (const [t, paths] of titles) if (paths.length > 1) fail("titles", `duplicate title "${t}" on ${paths.slice(0, 4).join(", ")}${paths.length > 4 ? ` (+${paths.length - 4})` : ""}`);
  for (const [d, paths] of descs) if (paths.length > 1) fail("descriptions", `duplicate description on ${paths.slice(0, 4).join(", ")}${paths.length > 4 ? ` (+${paths.length - 4})` : ""}: "${d.slice(0, 60)}…"`);

  // robots.txt
  const rb = await rawGet(`${ORIGIN}/robots.txt`);
  if (rb.status !== 200) fail("/robots.txt", `status ${rb.status}`);
  else {
    if (!new RegExp(`^sitemap:\\s*${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/sitemap\\.xml\\s*$`, "im").test(rb.body)) fail("/robots.txt", `no "Sitemap: ${base}/sitemap.xml" line`);
    const disallowed = [...rb.body.matchAll(/^disallow:\s*(\S*)/gim)].map((m) => m[1]).filter(Boolean);
    for (const p of NOINDEX_PAGES) if (disallowed.some((d) => p === d || p.startsWith(d.endsWith("/") ? d : `${d}/`) || p === d.replace(/\/$/, ""))) {
      if (p === "/admin") continue; // /admin/ is a non-page area: allowed to be blocked
      fail("/robots.txt", `blocks ${p}, which carries a noindex tag (Google would never see the tag)`);
    }
    for (const must of ["/admin/", "/api-proxy/", "/go/"]) if (!disallowed.includes(must)) fail("/robots.txt", `does not disallow ${must}`);
    for (const l of locs) {
      const path = new URL(l).pathname;
      if (disallowed.some((d) => path.startsWith(d))) fail("/robots.txt", `blocks a sitemap URL: ${path}`);
    }
  }

  // noindex pages really are noindex (or redirect to a noindex page), and the 404 is noindex
  for (const path of [...NOINDEX_PAGES, "/__seo-check-missing-page"]) {
    const res = await rawGet(`${ORIGIN}${path}`);
    if (res.status >= 300 && res.status < 400) {
      const loc = String(res.headers.location ?? "");
      const target = await rawGet(new URL(loc, ORIGIN + "/").toString().replace(/^https?:\/\/[^/]+/, ORIGIN));
      const p = parse(target.body);
      const ok = /noindex/i.test(String(target.headers["x-robots-tag"] ?? "")) || p.robots.some((r) => /noindex/i.test(r ?? ""));
      if (!ok) fail(path, `redirects (${res.status}) to ${loc}, which is not noindex`);
      continue;
    }
    const p = parse(res.body);
    const isNoindex = /noindex/i.test(String(res.headers["x-robots-tag"] ?? "")) || p.robots.some((r) => /noindex/i.test(r ?? ""));
    if (!isNoindex) fail(path, `status ${res.status} but no noindex (robots meta: ${JSON.stringify(p.robots)})`);
    if (path === "/__seo-check-missing-page") {
      if (res.status !== 404) fail(path, `status ${res.status}, a missing page must answer 404`);
      if (!p.headings.some((h) => h.level === 1)) fail(path, "the 404 page has no <h1>");
      if (p.anchors.filter((a) => a.href.startsWith("/")).length < 5) warn(path, "the 404 page has few useful links");
    }
  }

  // Redirects
  const host = new URL(base).host;
  const bare = host.replace(/^www\./, "");
  const other = host.startsWith("www.") ? bare : `www.${bare}`;
  const expect308 = async (label, path, headers, wantLocation) => {
    const res = await rawGet(`${ORIGIN}${path}`, headers);
    const loc = String(res.headers.location ?? "");
    if (res.status !== 308) fail(label, `status ${res.status}, expected 308`);
    else if (loc.replace(/^https?:\/\/[^/]+/, (m) => m) !== wantLocation && new URL(loc, base).toString() !== wantLocation) fail(label, `redirects to ${loc}, expected ${wantLocation}`);
  };
  await expect308(`redirect: ${other} -> ${host}`, "/brokers", { host: other }, `${base}/brokers`);
  await expect308("redirect: trailing slash", "/brokers/", { host }, `${base}/brokers`);
  await expect308("redirect: http -> https", "/brokers", { host, "x-forwarded-proto": "http" }, `${base}/brokers`);
  for (const preview of ["demo-app.vercel.app", "demo-app.up.railway.app"]) {
    const res = await rawGet(`${ORIGIN}/`, { host: preview });
    if (!/noindex/i.test(String(res.headers["x-robots-tag"] ?? ""))) fail(`preview host ${preview}`, "no X-Robots-Tag: noindex header");
  }
  const real = await rawGet(`${ORIGIN}/`, { host });
  if (/noindex/i.test(String(real.headers["x-robots-tag"] ?? ""))) fail(`real host ${host}`, "the real domain must not send noindex");
  // The compare pages: the reversed order points its canonical at the fixed order.
  const pair = locs.map((l) => new URL(l).pathname).find((p) => /^\/brokers\/compare\/.+-vs-.+/.test(p));
  if (pair) {
    const [a, b] = pair.replace("/brokers/compare/", "").split("-vs-");
    const rev = await rawGet(`${ORIGIN}/brokers/compare/${b}-vs-${a}`, { host });
    const p = parse(rev.body);
    if (p.canonicals[0] !== `${base}${pair}`) fail("compare reversed order", `canonical ${p.canonicals[0]}, expected ${base}${pair}`);
  }

  if (JSON_OUT) {
    writeFileSync(JSON_OUT, JSON.stringify({ origin: ORIGIN, base, checked: facts.length, failures, warnings, pages: facts }, null, 2));
    console.log(`wrote ${JSON_OUT}`);
  }
  console.log(`\nchecked ${facts.length} sitemap URLs + ${NOINDEX_PAGES.length + 1} noindex/404 pages + redirects and robots.txt`);
  if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ` + [...new Set(warnings)].slice(0, 40).join("\n  "));
  if (failures.length) {
    console.log(`\nFAILED: ${failures.length} problem(s):\n  ` + failures.slice(0, 200).join("\n  "));
    process.exit(1);
  }
  console.log("\nPASSED: all SEO checks are clean.");
}

main().catch((e) => {
  console.error("seo-check crashed:", e);
  process.exit(2);
});
