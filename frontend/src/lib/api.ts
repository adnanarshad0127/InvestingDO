/**
 * Backend client for SERVER code (pages, layouts, route handlers).
 * Browser code uses lib/client-api.ts, which goes through /api-proxy so the login cookie works.
 */

// "localhost" can resolve to IPv6 on Windows and then fail; use IPv4 explicitly.
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace("localhost", "127.0.0.1").replace(/\/$/, "");

const TIMEOUT_MS = 8000;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api${path}`, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new ApiError("The data service is not reachable right now.", 503);
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") detail = body.detail;
    } catch {
      /* not JSON */
    }
    throw new ApiError(detail, res.status);
  }
  return (await res.json()) as T;
}

/* ------------------------------------------------------------------ types */
export type FaqItem = { question: string; answer: string };

export type Broker = {
  id: number;
  slug: string;
  name: string;
  website_url: string;
  logo_path: string;
  is_partner: boolean;
  is_sample: boolean;
  rating: number | null;
  tagline: string;
  founded_year: number | null;
  headquarters: string;
  regulators: string[];
  min_deposit_usd: number | null;
  max_leverage: string;
  spread_eurusd_pips: number | null;
  commission: string;
  deposit_fee: string;
  withdrawal_fee: string;
  inactivity_fee: string;
  withdrawal_speed: string;
  welcome_bonus: string;
  platforms: string[];
  instruments: string[];
  deposit_methods: string[];
  summary: string;
  verdict: string;
  pros: string[];
  cons: string[];
  red_flags: string[];
  faq: FaqItem[];
  reviewer_name: string;
  reviewed_on: string | null;
  updated_at: string | null;
  apply_available: boolean;
};

export type Bonus = {
  id: number;
  broker_id: number | null;
  broker_slug: string | null;
  broker_name: string;
  /** False while the broker has no website or referral link saved, so a Claim button would lead nowhere. */
  apply_available: boolean;
  bonus_type: string;
  headline: string;
  summary: string;
  terms: { label: string; value: string }[];
  source_url: string;
  expires_on: string | null;
  last_verified_on: string | null;
  is_active: boolean;
  is_sample: boolean;
  sort_order: number;
  source: string;
  updated_at: string | null;
};

export type Quote = {
  symbol: string;
  name?: string;
  price: number;
  prev_close?: number | null;
  change?: number | null;
  change_pct?: number | null;
  high?: number | null;
  low?: number | null;
  volume?: number | null;
  week52_high?: number | null;
  week52_low?: number | null;
  market_cap?: number | null;
  /** Last month of daily closes, oldest first. Drawn as a small trend line; missing for some providers. */
  spark?: number[] | null;
  sector?: string;
  asset_class?: string;
  group?: string;
  gap_pct?: number;
};

export type MarketMeta = {
  available: boolean;
  as_of: string | null;
  stale: boolean;
  provider: string | null;
  market_open: boolean;
};

export type StocksData = {
  indices: Quote[];
  gainers: Quote[];
  losers: Quote[];
  most_active: Quote[];
  near_52w_high: Quote[];
  near_52w_low: Quote[];
  sectors: { sector: string; avg_change_pct: number; count: number }[];
  earnings: { symbol: string; date: string; hour: string | null; eps_estimate: number | null; revenue_estimate: number | null }[];
  rows: Quote[];
};
export type EtfsData = {
  indices: Quote[];
  leaders: Quote[];
  laggards: Quote[];
  asset_classes: { asset_class: string; avg_change_pct: number; count: number }[];
  rows: Quote[];
};
export type FuturesData = { groups: { group: string; rows: Quote[] }[]; rows: Quote[]; open: boolean };

export type SessionUser = { id: number; email: string; is_admin: boolean; created_at: string | null };

/* ------------------------------------------------------------------ brokers */
// Cached for an hour. Saving a broker in the admin screens calls /admin/revalidate, which clears the "brokers" tag.
export const getBrokers = () => request<Broker[]>("/brokers", { next: { revalidate: 3600, tags: ["brokers"] } });
export const getBroker = (slug: string) =>
  request<Broker>(`/brokers/${encodeURIComponent(slug)}`, { next: { revalidate: 3600, tags: ["brokers"] } });

export { BROKER_LINK_REL, getRegisterUrl } from "@/lib/broker-links";

/** Like getBrokers() but never throws: the page shows an empty state instead of crashing. */
export async function getBrokersSafe(): Promise<{ brokers: Broker[]; error: boolean }> {
  try {
    return { brokers: await getBrokers(), error: false };
  } catch {
    return { brokers: [], error: true };
  }
}

/* ------------------------------------------------------------------ bonuses, news, market */
export const getBonuses = () => request<Bonus[]>("/bonuses", { next: { revalidate: 300, tags: ["bonuses"] } });

export async function getBonusesSafe(): Promise<{ bonuses: Bonus[]; error: boolean }> {
  try {
    return { bonuses: await getBonuses(), error: false };
  } catch {
    return { bonuses: [], error: true };
  }
}

/* ------------------------------------------------------------------ news */
// Ported from the FX Advisor Pro site. The backend keeps about a week of stories per category in its own store and refreshes
// them in the background (NEWS_REFRESH_MINUTES), so these calls only read a stored copy.

export interface NewsArticle {
  id: number;
  headline: string;
  summary: string;
  image: string | null;
  source: string;
  url: string;
  /** Unix seconds. */
  datetime: number;
  /** Ticker symbols the story is about (may be empty). */
  related: string[];
}

/** How often a page re-reads headlines (seconds). The backend refreshes its stored copy in the background
 *  (NEWS_REFRESH_MINUTES); this only decides how soon a visitor's page notices a change. */
export const NEWS_REVALIDATE_SECONDS = 300;

export interface NewsFeed {
  articles: NewsArticle[];
  /** When the backend last fetched this category (ISO), or null if unknown. */
  updatedAt: string | null;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const asText = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : "");
const asNumber = (v: unknown): number => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};
const asTextList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** The address back if it is a web (http or https) link, otherwise null. Keeps javascript: and data: links out of the page. */
export function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  try {
    const { protocol } = new URL(trimmed);
    return protocol === "https:" || protocol === "http:" ? trimmed : null;
  } catch {
    return null;
  }
}

function normalizeArticle(raw: unknown): NewsArticle | null {
  if (!isRecord(raw)) return null;
  const headline = asText(raw.headline).trim();
  const url = safeHttpUrl(raw.url);
  if (!headline || !url) return null; // a card without a title or a safe link is useless
  return {
    id: asNumber(raw.id),
    headline,
    summary: asText(raw.summary),
    image: safeHttpUrl(raw.image),
    source: asText(raw.source),
    url,
    datetime: asNumber(raw.datetime),
    related: asTextList(raw.related).filter((t) => /^[A-Z][A-Z0-9.-]{0,9}$/.test(t)),
  };
}

// Never throws: news is a secondary feature and must not take a page down (e.g. FINNHUB_API_KEY not
// configured yet, API timeout, malformed item). Callers render their own empty state for an empty list.
export async function getNewsFeed(params?: { category?: string; limit?: number }): Promise<NewsFeed> {
  const query = new URLSearchParams();
  if (params?.category) query.set("category", params.category);
  if (params?.limit) query.set("limit", String(params.limit));

  try {
    const res = await fetch(`${API_BASE_URL}/api/news?${query.toString()}`, {
      next: { revalidate: NEWS_REVALIDATE_SECONDS, tags: ["news"] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { articles: [], updatedAt: null };
    const data: unknown = await res.json();
    const articles = Array.isArray(data) ? data.map(normalizeArticle).filter((a): a is NewsArticle => a !== null) : [];
    return { articles, updatedAt: res.headers.get("x-news-updated") };
  } catch (err) {
    console.warn("[api] news unavailable:", err instanceof Error ? err.message : err);
    return { articles: [], updatedAt: null };
  }
}

export async function getNews(params?: { category?: string; limit?: number }): Promise<NewsArticle[]> {
  return (await getNewsFeed(params)).articles;
}

type MarketReply<T> = { meta: MarketMeta; data: T };
const market = <T,>(kind: string) => request<MarketReply<T>>(`/market/${kind}`, { next: { revalidate: 30 } });

export async function getMarketSafe<T>(kind: "stocks" | "etfs" | "futures"): Promise<MarketReply<T> | null> {
  try {
    return await market<T>(kind);
  } catch {
    return null;
  }
}

/** WebSocket address of the live forex strip (the browser connects to the backend directly). */
export function getWsUrl(): string {
  return `${API_BASE_URL.replace(/^http/, "ws")}/ws/ticker`;
}

/* -------------------------------------------------------------------- admin */
export type ClickStats = { today: number; days_7: number; days_30: number; total: number };
export type AdminBroker = Broker & {
  affiliate_ib_link: string | null;
  is_active: boolean;
  sort_order: number;
  has_referral_link: boolean;
  clicks: ClickStats;
};
export type AdminUser = SessionUser & { is_active: boolean; source: string; last_login_at: string | null };
export type AdminLead = {
  id: number;
  created_at: string | null;
  name: string;
  phone: string;
  whatsapp: string;
  telegram: string;
  email: string;
  country: string;
  date_of_birth: string | null;
  gender: string;
  interests: string[];
  preferred_contact: string;
  message: string;
  source: string;
  consent: boolean;
  sent_to_sheet: boolean;
};
