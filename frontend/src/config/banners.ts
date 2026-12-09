/**
 * Advertising: banner slots, side ads and pop-up ads. See WEBSITE_GUIDE.md, section 13.
 *
 * Everything for the partner brokers (Vida Markets, PrimeXBT, Xellion) is ON. The switches are near the top of each part:
 *  - PARTNER_BANNERS_ON   every partner ad at once (slots, side ads and pop-ups)
 *  - PARTNER_BANNERS[...].on   one broker
 *  - SIDE_ADS_ON, POPUP_ADS.*.on   the side ads and each kind of pop-up
 * The site works fine without ads.
 *
 * Steps for another broker's banners:
 *  1. Put the images in public/images/banners/<broker-slug>/ (.webp recommended).
 *  2. Add the broker and its offers to PARTNER_BANNERS (or fill in a slot by hand) and set enabled: true.
 *  3. Clicks go through /go/<broker-slug>?src=<where>-<offer> so they are counted at /admin/brokers (the helpers below do this).
 *
 * On the live site a disabled slot renders nothing. In development it shows a dashed box with its name.
 */
import { getRegisterUrl } from "@/lib/broker-links";

export type BannerFormat = "wide" | "rectangle" | "skyscraper-left" | "skyscraper-right";

export type BannerImage = {
  imageUrl: string;
  href?: string;
  altText: string;
  imageWidth?: number;
  imageHeight?: number;
  /** Optional phone-sized image. */
  mobile?: { imageUrl: string; imageWidth?: number; imageHeight?: number };
};

export type BannerContent =
  | ({ type: "image" } & BannerImage)
  | { type: "iframe"; src: string; title: string }
  /** Third-party HTML/JS ad tag. Always rendered inside a sandboxed frame without access to this site. */
  | { type: "script"; html: string; title: string };

export type BannerCarousel = {
  slides: BannerImage[];
  stageDesktop: { width: number; height: number };
  stageMobile: { width: number; height: number };
  startAt?: number;
  intervalMs?: number;
};

export type BannerSlotConfig = {
  enabled: boolean;
  format: BannerFormat;
  heightDesktop?: number;
  heightMobile?: number;
  content?: BannerContent;
  carousel?: BannerCarousel;
  /** Swap in a different advertiser on that broker's own pages, keyed by broker slug. */
  scoped?: Record<string, Omit<BannerSlotConfig, "scoped" | "scopedOnly" | "format"> & { format?: BannerFormat }>;
  /** Only show this slot on a scoped page. */
  scopedOnly?: boolean;
};

export type BannerSlotName =
  | "home-wide"
  | "home-mid"
  | "brokers-wide"
  | "bonuses-wide"
  | "news-wide"
  | "academy-wide"
  | "compare-wide"
  | "markets-wide"
  | "review-rectangle"
  | "news-rectangle";

/* ---- Partner banners (made 2 Nov 2026) ----------------------------------------------------------------------------------
 * The pictures are in public/images/banners/<broker-slug>/<broker-slug>-<offer>-<size>.webp
 * (sizes 600x90, 320x100, 300x250, and 120x600 for the side ads). Every claim on a banner is one the broker makes on its own
 * website; the source pages are written at the top of each build.py in the Banners folder. Every banner carries
 * "T&Cs apply. Your capital is at risk."
 *
 * LEFT OUT ON PURPOSE (do not add without checking):
 *  - Vida Markets "20% credit bonus" banners: they say "Min. deposit $50" (Vida's page), but through our link the bonus needs
 *    $2,000 to $3,000 (see real_bonuses.py), so the banner would contradict this site.
 *  - PrimeXBT "welcome bonus up to $500" banners: this site lists PrimeXBT's Rewards Center instead.
 *  - PU Prime: it is not a broker on this site yet (it needs a broker entry first, then /go/pu-prime works).
 */
export const PARTNER_BANNERS_ON = true;

type PartnerOffer = { key: string; alt: string; /** Also drawn as a 120x600 side ad. */ tall?: boolean };
type Partner = { name: string; on: boolean; offers: PartnerOffer[] };

const PARTNER_BANNERS: Record<string, Partner> = {
  "vida-markets": {
    name: "Vida Markets",
    on: true,
    offers: [
      { key: "start-30", alt: "start from a $30 deposit", tall: true },
      { key: "platforms", alt: "MT4 and MT5, plus PAMM and Social Trading" },
      { key: "free-demo", alt: "free demo account" },
    ],
  },
  primexbt: {
    name: "PrimeXBT",
    on: true,
    offers: [
      { key: "no-minimum", alt: "no minimum deposit", tall: true },
      { key: "free-demo", alt: "free $10,000 practice account" },
    ],
  },
  xellion: {
    name: "Xellion",
    on: true,
    offers: [
      { key: "start-50", alt: "start from a $50 deposit", tall: true },
      { key: "platforms", alt: "MT5, WebTrader and the Xellion app" },
      { key: "free-demo", alt: "free demo account" },
    ],
  },
};

type Kind = "wide" | "rectangle" | "tall";

const SIZE: Record<Kind, string> = { wide: "600x90", rectangle: "300x250", tall: "120x600" };

function bannerPath(slug: string, offer: string, size: string): string {
  return `/images/banners/${slug}/${slug}-${offer}-${size}.webp`;
}

/**
 * One banner. `tag` says where it is shown (home, bonus, pop, exit, ...): clicks arrive as /go/<slug>?src=<tag>-<offer>,
 * so the placement is stored with every click (the admin screen shows totals per broker only for now). The tag plus the offer must stay within 40 characters.
 */
function partnerSlide(slug: string, offer: PartnerOffer, kind: Kind, tag: string): BannerImage {
  const href = getRegisterUrl(slug, `${tag}-${offer.key}`);
  const altText = `${PARTNER_BANNERS[slug].name}: ${offer.alt}. Apply for an account. T&Cs apply. Your capital is at risk.`;
  if (kind === "rectangle") {
    return { imageUrl: bannerPath(slug, offer.key, SIZE.rectangle), href, altText, imageWidth: 300, imageHeight: 250 };
  }
  if (kind === "tall") {
    return { imageUrl: bannerPath(slug, offer.key, SIZE.tall), href, altText, imageWidth: 120, imageHeight: 600 };
  }
  return {
    imageUrl: bannerPath(slug, offer.key, SIZE.wide),
    href,
    altText,
    imageWidth: 600,
    imageHeight: 90,
    mobile: { imageUrl: bannerPath(slug, offer.key, "320x100"), imageWidth: 320, imageHeight: 100 },
  };
}

const activePartners = (): string[] => Object.keys(PARTNER_BANNERS).filter((slug) => PARTNER_BANNERS[slug].on);

/** One banner from each broker in turn, so neighbours are never the same broker. `rounds` is how many offers each broker gives. */
function interleaved(kind: Kind, tag: string, rounds: number, onlyTall = false): BannerImage[] {
  const out: BannerImage[] = [];
  for (let i = 0; i < rounds; i++) {
    for (const slug of activePartners()) {
      const offers = onlyTall ? PARTNER_BANNERS[slug].offers.filter((o) => o.tall) : PARTNER_BANNERS[slug].offers;
      const offer = offers[i];
      if (offer) out.push(partnerSlide(slug, offer, kind, tag));
    }
  }
  return out;
}

const hasPartners = PARTNER_BANNERS_ON && activePartners().length > 0;

/** A wide strip for a page. `startAt` differs per page so two strips on one page do not open on the same broker. */
function wideSlot(tag: string, startAt: number): BannerSlotConfig {
  return {
    enabled: hasPartners,
    format: "wide",
    heightDesktop: 120,
    heightMobile: 100,
    carousel: hasPartners
      ? { slides: interleaved("wide", tag, 3), stageDesktop: { width: 600, height: 90 }, stageMobile: { width: 320, height: 100 }, startAt, intervalMs: 7000 }
      : undefined,
  };
}

/** The 300x250 on a broker's own review page: only that broker's banners. */
const rectangleScoped: NonNullable<BannerSlotConfig["scoped"]> = {};
for (const slug of activePartners()) {
  rectangleScoped[slug] = {
    enabled: true,
    heightDesktop: 250,
    heightMobile: 250,
    carousel: {
      slides: PARTNER_BANNERS[slug].offers.map((o) => partnerSlide(slug, o, "rectangle", "review")),
      stageDesktop: { width: 300, height: 250 },
      stageMobile: { width: 300, height: 250 },
      intervalMs: 7000,
    },
  };
}

export const BANNER_SLOTS: Record<BannerSlotName, BannerSlotConfig> = {
  /* Page strips. Each one rotates through the brokers; startAt keeps two strips on one page from matching. */
  "home-wide": wideSlot("home", 0),
  "home-mid": wideSlot("home2", 4),
  "brokers-wide": wideSlot("brokers", 0),
  "bonuses-wide": wideSlot("bonus", 2),
  "news-wide": wideSlot("news", 5),
  "academy-wide": wideSlot("academy", 3),
  "compare-wide": wideSlot("compare", 6),
  "markets-wide": wideSlot("markets", 1),
  "review-rectangle": {
    enabled: hasPartners,
    format: "rectangle",
    heightDesktop: 250,
    heightMobile: 250,
    scopedOnly: true,
    scoped: hasPartners ? rectangleScoped : undefined,
  },
  /* A 300x250 beside the news list is not placed on the page yet. */
  "news-rectangle": { enabled: false, format: "rectangle", heightDesktop: 250, heightMobile: 250 },
};

/**
 * Broker pages that belong to ONE advertiser: only that broker's scoped banners appear there.
 * Add a broker slug to the list to make its review page exclusive.
 */
export const EXCLUSIVE_PAGES: string[] = [];

/* ---- Side ads --------------------------------------------------------------------------------------------------------------
 * Two tall 120x600 ads in the empty margins either side of a page's content. They are NOT fixed to the screen any more (that
 * made them slide over the dark hero, the logo strip and the photos). Each one lives inside a <SideAdZone> wrapped around ONE
 * light (white or sage) section of a page, sticks to the top of the screen while that section scrolls past, and leaves with it.
 * Zones are placed on /brokers, /bonuses and /news (see components/side-ads.tsx). The home page, the market pages, the lesson
 * pages and every dark section have none. They need a screen at least 1480px wide and 760px tall; elsewhere nothing changes.
 * To add one to another page: wrap a long light section in <SideAdZone>. To turn them all off: SIDE_ADS_ON = false.
 */
export const SIDE_ADS_ON = true;

/** `startAt` is the slide the ad opens on, so a page's side ads can differ from that page's strip. The right side opens one slide after the left. */
export function sideAdCarousel(side: "left" | "right", startAt = 0): BannerCarousel | null {
  if (!hasPartners || !SIDE_ADS_ON) return null;
  const slides = interleaved("tall", "side", 1, true);
  if (slides.length === 0) return null;
  const first = (side === "left" ? startAt : startAt + 1) % slides.length;
  return { slides, stageDesktop: { width: 120, height: 600 }, stageMobile: { width: 120, height: 600 }, startAt: first, intervalMs: 9000 };
}

/* ---- Pop-up ads ------------------------------------------------------------------------------------------------------------
 * Three kinds. Each one is dismissible, never covers the page without a way out, and is capped so a visitor is not
 * nagged: it is shown at most once per `hideForHours` per browser.
 *   card  a small card that slides in at the bottom left of the screen (from 640px wide, on a scroll or after a delay)
 *   bar   a bar along the bottom on phones
 *   exit  a window in the middle of the screen when a mouse leaves the page towards the tabs (computers with a mouse only)
 * A full-screen pop-up is never shown on phones: it irritates visitors and Google can lower the ranking of such pages.
 * Not shown on: /admin, sign-in and sign-up, the legal pages, /contact, /agent, and the lesson pages of the academy.
 */
export const POPUP_ADS = {
  on: true,
  card: { on: true, afterSeconds: 8, scrollPercent: 40, hideForHours: 6 },
  bar: { on: true, afterSeconds: 6, scrollPercent: 30, hideForHours: 6 },
  exit: { on: true, minSeconds: 15, hideForHours: 24 },
};

export type PopupKind = "card" | "bar" | "exit";

/** What a page may show. `broker` is set on a review page of a partner broker: only that broker's ads appear there. */
export type AdContext = { allowed: boolean; broker?: string };

const AD_FREE_PAGES = ["/admin", "/login", "/signup", "/privacy", "/terms", "/disclosure", "/contact", "/agent", "/about", "/go"];

export function adContext(pathname: string | null): AdContext {
  const path = (pathname ?? "/").split("?")[0].replace(/\/+$/, "") || "/";
  if (AD_FREE_PAGES.some((p) => path === p || path.startsWith(`${p}/`))) return { allowed: false };
  // Lesson pages: the reader is concentrating, so no pop-ups or side ads there.
  if (/^\/(academy|learn)\/.+/.test(path)) return { allowed: false };
  const review = /^\/brokers\/([^/]+)$/.exec(path);
  if (review && review[1] !== "compare") {
    const slug = decodeURIComponent(review[1]);
    return PARTNER_BANNERS[slug]?.on && hasPartners ? { allowed: true, broker: slug } : { allowed: false };
  }
  return { allowed: true };
}

/** The slides for a pop-up: all partners on most pages, only that broker on its own review page. Null when there is nothing to show. */
export function popupCarousel(kind: PopupKind, broker?: string): BannerCarousel | null {
  if (!hasPartners || !POPUP_ADS.on || !POPUP_ADS[kind].on) return null;
  const tag = kind === "card" ? "pop" : kind === "bar" ? "bar" : "exit";
  let slides: BannerImage[];
  if (kind === "bar") {
    slides = broker
      ? PARTNER_BANNERS[broker].offers.map((o) => partnerSlide(broker, o, "wide", tag))
      : interleaved("wide", tag, 2);
  } else {
    slides = broker ? PARTNER_BANNERS[broker].offers.map((o) => partnerSlide(broker, o, "rectangle", tag)) : interleaved("rectangle", tag, 2);
  }
  if (slides.length === 0) return null;
  return kind === "bar"
    ? { slides, stageDesktop: { width: 600, height: 90 }, stageMobile: { width: 320, height: 100 }, intervalMs: 6000 }
    : { slides, stageDesktop: { width: 300, height: 250 }, stageMobile: { width: 300, height: 250 }, intervalMs: 6000 };
}

/* Example (copy, edit, then set enabled: true):
"home-wide": {
  enabled: true,
  format: "wide",
  heightDesktop: 120,
  heightMobile: 100,
  content: { type: "image", imageUrl: "/images/banners/broker-a/home-wide.webp", href: "/go/broker-a?src=home",
             altText: "Broker A: open an account", imageWidth: 970, imageHeight: 120 },
},
*/
