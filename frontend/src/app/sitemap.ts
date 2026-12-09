import type { MetadataRoute } from "next";
import { ACADEMY } from "@/content/academy";
import { MODULES } from "@/content/academy/modules";
import { getBrokersSafe } from "@/lib/api";
import { pairSlug } from "@/lib/broker-format";
import { BASE_URL } from "@/lib/site-config";

export const dynamic = "force-dynamic";

// lastModified is only ever a date that is real and shown on the page: a broker's "Last reviewed" date. Pages without such a
// date (the hubs, lessons, modules) carry no lastModified at all, because a made-up "today" teaches Google to ignore the field.

// /news is left out on purpose: the page is noindex (see app/news/page.tsx). Add it back together with removing `noindex` there.
const STATIC: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1, freq: "daily" },
  { path: "/brokers", priority: 0.9, freq: "daily" },
  { path: "/bonuses", priority: 0.9, freq: "daily" },
  { path: "/learn", priority: 0.8, freq: "weekly" },
  { path: "/academy", priority: 0.8, freq: "weekly" },
  { path: "/stocks", priority: 0.6, freq: "hourly" },
  { path: "/etfs", priority: 0.6, freq: "hourly" },
  { path: "/futures", priority: 0.6, freq: "hourly" },
  { path: "/currencies", priority: 0.6, freq: "daily" },
  { path: "/crypto", priority: 0.6, freq: "daily" },
  { path: "/agent", priority: 0.5, freq: "monthly" },
  { path: "/about", priority: 0.5, freq: "monthly" },
  { path: "/contact", priority: 0.5, freq: "monthly" },
  { path: "/disclosure", priority: 0.3, freq: "yearly" },
  { path: "/terms", priority: 0.3, freq: "yearly" },
  { path: "/privacy", priority: 0.3, freq: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Sample brokers are fictional placeholders and carry noindex, so they stay out of the sitemap.
  const { brokers: all } = await getBrokersSafe();
  const brokers = all.filter((b) => !b.is_sample);
  const urls: MetadataRoute.Sitemap = STATIC.map((s) => ({ url: `${BASE_URL}${s.path}`, changeFrequency: s.freq, priority: s.priority }));

  for (const c of ACADEMY) urls.push({ url: `${BASE_URL}/learn/${c.id}`, changeFrequency: "monthly", priority: 0.7 });
  for (const m of MODULES) urls.push({ url: `${BASE_URL}/academy/${m.id}`, changeFrequency: "monthly", priority: 0.7 });

  for (const b of brokers) {
    urls.push({ url: `${BASE_URL}/brokers/${b.slug}`, ...(b.reviewed_on ? { lastModified: b.reviewed_on } : {}), changeFrequency: "weekly", priority: 0.8 });
  }
  // Every pair of listed brokers has a comparison page (alphabetical order is the canonical one).
  // Its date is the later of the two reviews, and only when both brokers have one.
  const reviewed = new Map(brokers.map((b) => [b.slug, b.reviewed_on]));
  const slugs = brokers.map((b) => b.slug).sort();
  for (let i = 0; i < slugs.length; i++) {
    for (let j = i + 1; j < slugs.length; j++) {
      const da = reviewed.get(slugs[i]);
      const db = reviewed.get(slugs[j]);
      const lastModified = da && db ? (da > db ? da : db) : undefined;
      urls.push({ url: `${BASE_URL}/brokers/compare/${pairSlug(slugs[i], slugs[j])}`, ...(lastModified ? { lastModified } : {}), changeFrequency: "weekly", priority: 0.5 });
    }
  }
  return urls;
}
