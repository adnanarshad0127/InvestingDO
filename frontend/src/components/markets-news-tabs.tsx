"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { NewsArticle } from "@/lib/api";
import { NewsListGrid } from "@/components/news-list-grid";

const TABS = [
  { key: "all", label: "All" },
  { key: "stocks", label: "Stocks" },
  { key: "gold", label: "Gold" },
  { key: "forex", label: "Forex" },
  { key: "crypto", label: "Crypto" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function MarketsNewsTabs({
  all,
  stocks,
  gold,
  crypto,
  forex,
}: {
  all: NewsArticle[];
  stocks: NewsArticle[];
  gold: NewsArticle[];
  crypto: NewsArticle[];
  forex: NewsArticle[];
}) {
  const [active, setActive] = useState<TabKey>("all");
  const data = { all, stocks, gold, crypto, forex }[active];

  return (
    <div>
      <div role="tablist" aria-label="Market news category" className="mb-6 flex gap-2 overflow-x-auto border-b border-ink/10">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`markets-tab-${tab.key}`}
            aria-selected={active === tab.key}
            aria-controls="markets-tabpanel"
            onClick={() => setActive(tab.key)}
            className={cn(
              "shrink-0 border-b-2 px-3 pb-3 text-sm font-medium transition-colors",
              active === tab.key
                ? "border-emerald-dark text-ink"
                : "border-transparent text-muted hover:text-ink"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="markets-tabpanel" aria-labelledby={`markets-tab-${active}`}>
        <NewsListGrid key={active} articles={data} groupByDay pageSize={12} />
      </div>
    </div>
  );
}
