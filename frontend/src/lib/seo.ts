import type { Metadata } from "next";
import { activeChannels } from "@/config/channels";
import { BASE_URL, CONTACT_EMAIL, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site-config";

/*
  The one place that decides what every page tells search engines and social networks.
  Pages never write <title>, canonical, Open Graph or robots values by hand: they call pageMetadata() and pageSchema().

  Length rules (checked for every page in the sitemap by `npm run check:seo`):
    title       45 to 60 characters including " | Investing Do"  -> the page part is 30 to 45 characters
    description 130 to 160 characters, whole sentences
*/

export const ORG_ID = `${BASE_URL}/#organization`;
export const SITE_ID = `${BASE_URL}/#website`;

const TITLE_SUFFIX = ` | ${SITE_NAME}`; // added by the layout's title template
export const TITLE_MIN = 45;
export const TITLE_MAX = 60;
export const DESC_MIN = 130;
export const DESC_MAX = 160;

/** The default share image (app/opengraph-image.tsx). Used by every page that has no picture of its own. */
export const DEFAULT_OG_IMAGE = { path: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME}: ${SITE_TAGLINE}` };

/** The logo used in structured data: a square mark, large enough for search results. */
export const LOGO_PATH = "/images/logo/D_avatar.svg";

function squash(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function cut(text: string, max: number): string {
  const t = squash(text);
  if (t.length <= max) return t;
  const sliced = t.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? sliced.slice(0, lastSpace) : sliced).replace(/[\s,;:.\-–]+$/, "")}…`;
}

/** The longest the page part of a title can be, so that "<page part> | Investing Do" stays within 60 characters. */
export const TITLE_PART_MAX = TITLE_MAX - TITLE_SUFFIX.length;

/** Keeps the page title (plus the site-name suffix) within 60 characters. Safety net only: write titles to fit. */
export function fitTitle(title: string): string {
  return cut(title, TITLE_PART_MAX);
}

/** Keeps descriptions within 160 characters. Safety net only: write descriptions to fit (see buildDescription). */
export function fitDescription(description: string): string {
  return cut(description, DESC_MAX);
}

/**
 * Takes several wordings of the same title and uses the longest one that fits. Used where the name changes the length,
 * for example "<broker> review: fees, spreads and regulation" for a short name and a long one.
 */
export function pickTitle(variants: string[]): string {
  const clean = variants.map(squash).filter(Boolean);
  const fits = clean.filter((v) => v.length <= TITLE_PART_MAX).sort((a, b) => b.length - a.length);
  if (fits.length) return fits[0];
  return fitTitle([...clean].sort((a, b) => a.length - b.length)[0] ?? SITE_NAME);
}

/**
 * Builds a description from whole sentences, most important first, adding each one only if the result stays within
 * 160 characters. Nothing is ever cut mid-sentence, and only facts passed in appear in it.
 */
export function buildDescription(sentences: string[]): string {
  let out = "";
  for (const raw of sentences) {
    const s = squash(raw);
    if (!s) continue;
    const next = out ? `${out} ${s}` : s;
    if (next.length <= DESC_MAX) out = next;
  }
  return out || fitDescription(sentences.map(squash).find(Boolean) ?? SITE_DESCRIPTION);
}

export function absoluteUrl(path: string): string {
  return `${BASE_URL}${path === "/" ? "" : path}`;
}

/** What the root layout and every indexable page tell crawlers: large image previews and full text snippets are welcome. */
export const INDEXABLE_ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

export const NOINDEX_ROBOTS: NonNullable<Metadata["robots"]> = { index: false, follow: false };

type MetaInput = {
  /** The page part of the title. The layout adds " | Investing Do". */
  title: string;
  description: string;
  /** The clean address of this page, with no query string. This is also the canonical address. */
  path: string;
  noindex?: boolean;
  type?: "website" | "article";
  /** Use the title exactly as written, with no " | Investing Do" added (the home page). */
  absoluteTitle?: boolean;
  /** A picture of this page, as a path or full address. Defaults to the site share image. */
  image?: { src: string; alt: string; width?: number; height?: number };
  /** Only for articles, and only real dates. */
  publishedTime?: string | null;
  modifiedTime?: string | null;
};

export function pageMetadata({ title, description, path, noindex = false, type = "website", absoluteTitle = false, image, publishedTime, modifiedTime }: MetaInput): Metadata {
  const t = absoluteTitle ? cut(title, TITLE_MAX) : fitTitle(title);
  const socialTitle = absoluteTitle ? t : `${t}${TITLE_SUFFIX}`;
  const d = fitDescription(description);
  const url = absoluteUrl(path);
  const img = image
    ? { url: image.src.startsWith("http") ? image.src : absoluteUrl(image.src), width: image.width ?? 1200, height: image.height ?? 630, alt: image.alt }
    : { url: absoluteUrl(DEFAULT_OG_IMAGE.path), width: DEFAULT_OG_IMAGE.width, height: DEFAULT_OG_IMAGE.height, alt: DEFAULT_OG_IMAGE.alt };
  return {
    title: absoluteTitle ? { absolute: t } : t,
    description: d,
    alternates: { canonical: url },
    robots: noindex ? NOINDEX_ROBOTS : INDEXABLE_ROBOTS,
    openGraph: {
      type,
      url,
      title: socialTitle,
      description: d,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [img],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description: d, images: [{ url: img.url, alt: img.alt }] },
  };
}

export type Crumb = { name: string; path: string };

export function breadcrumbSchema(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  };
}

type SchemaInput = {
  type?: "WebPage" | "CollectionPage" | "AboutPage" | "ContactPage" | "Article" | "FAQPage";
  name: string;
  description: string;
  path: string;
  crumbs?: Crumb[];
  extra?: Record<string, unknown>[];
  main?: Record<string, unknown>;
  /** Only real dates. Left out of the output when null or missing. */
  dates?: { published?: string | null; modified?: string | null };
  /** A named person who wrote or reviewed the page. When missing, the organization is the author. */
  authorName?: string | null;
  /** A picture of the page (path or full address). */
  image?: string;
};

/** One @graph per page: the page itself, its breadcrumbs, and anything extra (ItemList, FAQ, Review...). */
export function pageSchema({ type = "WebPage", name, description, path, crumbs, extra = [], main = {}, dates, authorName, image }: SchemaInput) {
  const url = absoluteUrl(path);
  const imageUrl = image ? (image.startsWith("http") ? image : absoluteUrl(image)) : absoluteUrl(DEFAULT_OG_IMAGE.path);
  const article =
    type === "Article"
      ? {
          headline: name.length > 110 ? name.slice(0, 109) : name,
          mainEntityOfPage: { "@id": `${url}#page` },
          image: [imageUrl],
          author: authorName ? { "@type": "Person", name: authorName } : { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME },
          publisher: { "@id": ORG_ID },
        }
      : {};
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": `${url}#page`,
        url,
        name,
        description,
        inLanguage: "en",
        isPartOf: { "@id": SITE_ID },
        ...(dates?.published ? { datePublished: dates.published } : {}),
        ...(dates?.modified ? { dateModified: dates.modified } : {}),
        ...article,
        ...main,
      },
      ...(crumbs ? [breadcrumbSchema(crumbs)] : []),
      ...extra,
    ],
  };
}

/** Social profiles that really exist (config/channels.ts). Chat apps are not profiles, so WhatsApp is left out. */
export function socialProfiles(): string[] {
  return activeChannels()
    .filter((c) => c.key !== "whatsapp")
    .map((c) => c.href);
}

/**
 * Linked Organization + WebSite + home WebPage graph, used on the home page.
 * There is no on-site search, so the WebSite carries no SearchAction (it would promise a feature that does not exist).
 */
export function siteGraph() {
  const sameAs = socialProfiles();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE_NAME,
        url: BASE_URL,
        logo: { "@type": "ImageObject", url: absoluteUrl(LOGO_PATH) },
        description: SITE_DESCRIPTION,
        ...(sameAs.length ? { sameAs } : {}),
        ...(CONTACT_EMAIL ? { contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL, availableLanguage: "English" } } : {}),
      },
      { "@type": "WebSite", "@id": SITE_ID, url: BASE_URL, name: SITE_NAME, description: SITE_DESCRIPTION, inLanguage: "en", publisher: { "@id": ORG_ID } },
      {
        "@type": "WebPage",
        "@id": `${BASE_URL}/#page`,
        url: BASE_URL,
        name: `${SITE_NAME}: ${SITE_TAGLINE}`,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": SITE_ID },
        about: { "@id": ORG_ID },
      },
    ],
  };
}
