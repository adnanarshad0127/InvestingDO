"use client";

import { useState, useSyncExternalStore } from "react";
import type { NewsArticle } from "@/lib/api";
import { NewsCard } from "@/components/news-card";

// A once-a-minute tick, so "Today" turns into "Yesterday" even if the page stays open past midnight.
function subscribe(listener: () => void) {
  const timer = setInterval(listener, 60_000);
  return () => clearInterval(timer);
}
const getNowMinute = (): number | null => Math.floor(Date.now() / 60_000);
// null on the server AND during hydration, so both render the same plain list. The day headings (which depend on the
// visitor's own clock and time zone) appear right after, exactly like <TimeAgo> does for "5m ago".
const getServerNowMinute = (): number | null => null;

const DAY_MS = 86_400_000;
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function dayOf(unixSeconds: number, nowMs: number): { key: string; label: string } {
  const d = new Date(unixSeconds * 1000);
  const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const daysAgo = Math.round((startOfDay(new Date(nowMs)) - startOfDay(d)) / DAY_MS);
  if (daysAgo <= 0) return { key, label: "Today" };
  if (daysAgo === 1) return { key, label: "Yesterday" };
  return { key, label: d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }) };
}

function groupByDay(articles: NewsArticle[], nowMs: number) {
  const groups: { key: string; label: string; items: NewsArticle[] }[] = [];
  for (const item of articles) {
    const day = dayOf(item.datetime, nowMs);
    const last = groups[groups.length - 1];
    if (last && last.key === day.key) last.items.push(item);
    else groups.push({ ...day, items: [item] });
  }
  return groups;
}

function Rows({ items }: { items: NewsArticle[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
      {items.map((item) => (
        <li key={`${item.id}-${item.url}`} className="border-b border-ink/10">
          <NewsCard item={item} variant="row" />
        </li>
      ))}
    </ul>
  );
}

/**
 * Dense two-column list: headline and summary on the left, a small picture on the right.
 *  - `groupByDay`: newest first, under "Today", "Yesterday" and dated headings (the backlog the server keeps for a week).
 *  - `pageSize`: show this many at first and a "Show more" button for the rest.
 */
export function NewsListGrid({ articles, groupByDay: byDay = false, pageSize }: { articles: NewsArticle[]; groupByDay?: boolean; pageSize?: number }) {
  const nowMinute = useSyncExternalStore(subscribe, getNowMinute, getServerNowMinute);
  const [visible, setVisible] = useState(pageSize ?? Infinity);

  if (articles.length === 0) {
    return <p className="text-sm text-muted">No articles available in this category right now.</p>;
  }

  const ordered = byDay ? [...articles].sort((a, b) => b.datetime - a.datetime) : articles;
  const shown = ordered.slice(0, visible);
  const remaining = ordered.length - shown.length;

  return (
    <div>
      {byDay && nowMinute !== null ? (
        groupByDay(shown, nowMinute * 60_000).map((group, i) => (
          <div key={group.key} role="group" aria-label={group.label} className={i === 0 ? undefined : "mt-8"}>
            <p aria-hidden="true" className="border-b border-ink/10 pb-2 text-sm font-semibold text-ink">
              {group.label}
            </p>
            <Rows items={group.items} />
          </div>
        ))
      ) : (
        <Rows items={shown} />
      )}
      {remaining > 0 && pageSize && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="rounded-full border border-forest px-5 py-2.5 text-[13px] font-semibold text-forest transition-colors hover:bg-forest hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-dark"
          >
            Show more headlines ({remaining} more)
          </button>
        </div>
      )}
    </div>
  );
}
