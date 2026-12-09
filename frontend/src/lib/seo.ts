import type { Metadata } from "next";
import { BASE_URL, SITE_NAME } from "@/lib/site-config";

export const ORG_ID = `${BASE_URL}/#organization`;
export const SITE_ID = `${BASE_URL}/#website`;

const TITLE_SUFFIX = ` | ${SITE_NAME}`; // added by the layout's title template
const TITLE_MAX = 60;
const DESC_MAX = 160;

function cut(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const sliced = t.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? sliced.slice(0, lastSpace) : sliced).replace(/[\s,;:.\-–]+$/, "")}…`;
}

/** Keeps the page title (plus the site-name suffix) within 60 characters. */
export function fitTitle(title: string): string {
  return cut(title, TITLE_MAX - TITLE_SUFFIX.length);
}

/** Keeps descriptions within 160 characters. Aim for 130 to 160 when writing them. */
export function fitDescription(description: string): string {
  return cut(description, DESC_MAX);
}

export function absoluteUrl(path: string): string {
  return `${BASE_URL}${path === "/" ? "" : path}`;
}

type MetaInput = {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  type?: "website" | "article";
};

export function pageMetadata({ title, description, path, noindex = false, type = "website" }: MetaInput): Metadata {
  const t = fitTitle(title);
  const d = fitDescription(description);
  const url = absoluteUrl(path);
  return {
    title: t,
    description: d,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: { type, url, title: `${t}${TITLE_SUFFIX}`, description: d, siteName: SITE_NAME },
    twitter: { card: "summary_large_image", title: `${t}${TITLE_SUFFIX}`, description: d },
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
};

/** One @graph per page: the page itself, its breadcrumbs, and anything extra (ItemList, FAQ, Review...). */
export function pageSchema({ type = "WebPage", name, description, path, crumbs, extra = [], main = {} }: SchemaInput) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": type, "@id": `${url}#page`, url, name, description, isPartOf: { "@id": SITE_ID }, ...main },
      ...(crumbs ? [breadcrumbSchema(crumbs)] : []),
      ...extra,
    ],
  };
}

/** Linked Organization + WebSite graph, used on the home page. */
export function siteGraph(sameAs: string[] = []) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, url: BASE_URL, ...(sameAs.length ? { sameAs } : {}) },
      { "@type": "WebSite", "@id": SITE_ID, url: BASE_URL, name: SITE_NAME, publisher: { "@id": ORG_ID } },
    ],
  };
}
