/**
 * One place for the site's identity. Everything marked PLACEHOLDER is waiting
 * for the owner's real value (see WEBSITE_GUIDE.md, section 17).
 */

// The site name. The logo (config/logo.ts) uses the same two words, and the share image shows the first part in green.
// DECISION FOR THE OWNER (SEO_AUDIT.md): "Investing Do" is taken from the logo and the project name. If the public name is
// written differently (for example "InvestingDo"), change it here and every title, schema block and the share image follow.
export const SITE_NAME_PARTS: [string, string] = ["Investing", "Do"];
export const SITE_NAME = SITE_NAME_PARTS.join(" ");

// PLACEHOLDER: replace with the real tagline.
export const SITE_TAGLINE = "Learn to trade. Compare brokers. Claim better deals.";

export const SITE_DESCRIPTION =
  "Free trading lessons, side-by-side broker comparisons and sign-up bonus listings with the terms shown up front, so you can choose with clear facts.";

// After this many days a "checked on" date is shown with a reminder to confirm the figure on the broker's own site.
export const DATA_STALE_AFTER_DAYS = 60;

// Set NEXT_PUBLIC_SITE_URL at build time to the real https address, for example https://www.your-real-domain.com.
// A production build stops with a clear message when it is missing or is a test address (next.config.ts, lib/base-url-rule.ts),
// because every canonical link, the sitemap and the structured data are built from it. The localhost fallback is for
// `next dev` and for local test builds only.
export const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "") || "http://localhost:3000";

// PLACEHOLDER: leave empty until there is a branded address; it is hidden while empty.
export const CONTACT_EMAIL = "";

export const RISK_WARNING =
  "CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. Only trade with money you can afford to lose.";

export const AFFILIATE_DISCLOSURE =
  "Some links on this site are affiliate links. If you open an account through them we may earn a commission, at no extra cost to you. This never changes the facts we publish about a broker.";

export type NavLink = {
  label: string;
  href: string;
  children?: { label: string; href: string; hint: string; locked?: boolean }[];
};

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  {
    label: "Markets",
    href: "/stocks",
    children: [
      { label: "Stocks", href: "/stocks", hint: "Movers, 52-week highs and lows, earnings" },
      { label: "ETFs", href: "/etfs", hint: "Funds by asset class" },
      { label: "Futures", href: "/futures", hint: "Indices, energy, metals, farm goods" },
      { label: "Currencies", href: "/currencies", hint: "Live forex chart and rates" },
      { label: "Crypto", href: "/crypto", hint: "One-month heat map and top coins" },
      { label: "News", href: "/news", hint: "Headlines across markets" },
      { label: "Analysis", href: "/analysis", hint: "Charts, calendar and correlation (members)", locked: true },
    ],
  },
  {
    label: "Brokers",
    href: "/brokers",
    children: [
      { label: "All brokers", href: "/brokers", hint: "Reviews, costs and regulation" },
      { label: "Compare two brokers", href: "/brokers/compare", hint: "Side by side" },
      { label: "How we compare", href: "/brokers#how-we-compare", hint: "The criteria we use" },
      { label: "Broker FAQ", href: "/brokers#faq", hint: "Leverage, spreads, safety" },
    ],
  },
  { label: "Bonuses", href: "/bonuses" },
  {
    label: "Learn",
    href: "/learn",
    children: [
      { label: "Trading academy", href: "/academy", hint: "12 modules, beginner to professional" },
      { label: "All chapters", href: "/learn#roadmap", hint: "Five chapters, beginner to confident" },
      { label: "1. Forex and CFD basics", href: "/learn/basics", hint: "Pairs, pips, lots, leverage" },
      { label: "2. How markets move", href: "/learn/markets", hint: "Rates, news and sessions" },
      { label: "3. Reading charts", href: "/learn/charts", hint: "Candles, trends, indicators" },
      { label: "4. Risk management", href: "/learn/risk", hint: "Position size and stops" },
      { label: "5. Choosing a broker", href: "/learn/brokers", hint: "Regulation, costs, bonuses" },
      { label: "What can you trade?", href: "/learn#markets", hint: "Forex, indices, stocks and more" },
    ],
  },
  { label: "Contact", href: "/contact" },
];
