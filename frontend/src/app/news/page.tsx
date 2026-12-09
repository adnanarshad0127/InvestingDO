import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { BannerSlot } from "@/components/banner-slot";
import { SideAdZone } from "@/components/side-ads";
import { JsonLd } from "@/components/json-ld";
import { AutoRefresh } from "@/components/auto-refresh";
import { MarketsNewsTabs } from "@/components/markets-news-tabs";
import { NewsCard } from "@/components/news-card";
import { NewsEmptyState } from "@/components/news-empty-state";
import { NewsListGrid } from "@/components/news-list-grid";
import { TimeAgo } from "@/components/time-ago";
import { getNewsFeed, type NewsArticle } from "@/lib/api";
import { pageMetadata, pageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "Live Forex, Crypto & Market News";
const DESCRIPTION =
  "Latest headlines on stocks, forex, crypto and corporate activity from leading financial news sources, refreshed throughout the day. Read today's market news.";

// Kept out of search results (and out of the sitemap), as on the site this page was ported from: the page is a feed of other
// publishers' headlines. To let search engines list it, delete `noindex: true` here and add "/news" back to STATIC in app/sitemap.ts.
export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/news", noindex: true });

/** How many stories to ask for per category. The server keeps about a week of them; the lists below show the newest
 *  first, grouped by day, with a "Show more" button. */
const BACKLOG = 40;

function mergeByDatetime(...lists: NewsArticle[][]): NewsArticle[] {
  const seen = new Set<number>();
  const merged: NewsArticle[] = [];
  for (const item of lists.flat()) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  return merged.sort((a, b) => b.datetime - a.datetime).slice(0, 60);
}

export default async function NewsPage() {
  const [generalFeed, cryptoFeed, forexFeed, mergerFeed, goldFeed, stocksFeed] = await Promise.all([
    getNewsFeed({ category: "general", limit: BACKLOG }),
    getNewsFeed({ category: "crypto", limit: BACKLOG }),
    getNewsFeed({ category: "forex", limit: BACKLOG }),
    getNewsFeed({ category: "merger", limit: BACKLOG }),
    getNewsFeed({ category: "gold", limit: BACKLOG }),
    getNewsFeed({ category: "stocks", limit: BACKLOG }),
  ]);
  const general = generalFeed.articles;
  const crypto = cryptoFeed.articles;
  const forex = forexFeed.articles;
  const merger = mergerFeed.articles;
  const gold = goldFeed.articles;
  const stocks = stocksFeed.articles;

  const hasNews = [general, crypto, forex, merger, gold, stocks].some((list) => list.length > 0);
  const marketsAll = mergeByDatetime(stocks, gold, forex, crypto);
  const [lead, ...rest] = general;
  const updated = generalFeed.updatedAt ? Math.floor(Date.parse(generalFeed.updatedAt) / 1000) : 0;

  return (
    <>
      <JsonLd data={pageSchema({ type: "CollectionPage", name: "Market news", description: DESCRIPTION, path: "/news", crumbs: [{ name: "Home", path: "/" }, { name: "News", path: "/news" }] })} />
      <AutoRefresh seconds={300} />
      <PageHero crumb="News" eyebrow="Markets" title="Market news" lede="Latest headlines on stocks, gold, forex, crypto, and corporate activity.">
        {updated > 0 && (
          <p className="text-sm text-white/70">
            Headlines refreshed <TimeAgo unixSeconds={updated} />. Stories from the past week stay below, and this page updates itself.
          </p>
        )}
      </PageHero>
      {/* Advertising: a strip above the headlines (config/banners.ts, slot "news-wide"). */}
      <BannerSlot name="news-wide" band="bg-white" />
      <SideAdZone startAt={0}>
        {!hasNews ? (
          <section className="bg-sage py-16">
            <div className="mx-auto max-w-[1170px] px-5">
              <NewsEmptyState />
              <p className="mt-10 text-center text-xs text-muted">Headlines belong to their publishers. Nothing here is advice or a recommendation to trade.</p>
            </div>
          </section>
        ) : (
          <>
            <section id="top-stories" className="bg-sage py-16">
              <div className="mx-auto max-w-[1170px] space-y-6 px-5">
                <h2 className="text-2xl font-bold text-ink">Top Stories</h2>
                {lead && <NewsCard item={lead} variant="feature" />}
                {rest.length > 0 && (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.slice(0, 3).map((item) => (
                      <NewsCard key={`${item.id}-${item.url}`} item={item} />
                    ))}
                  </div>
                )}
                {rest.length > 3 && <NewsListGrid articles={rest.slice(3)} groupByDay pageSize={12} />}
              </div>
            </section>

            <section id="markets" className="bg-white py-16">
              <div className="mx-auto max-w-[1170px] px-5">
                <h2 className="mb-6 text-2xl font-bold text-ink">Markets</h2>
                <MarketsNewsTabs all={marketsAll} stocks={stocks} gold={gold} crypto={crypto} forex={forex} />
                {forex.length <= 2 && (
                  <p className="mt-6 text-xs text-muted">
                    Our free news source only carries a handful of dedicated forex headlines at any given moment. For live forex data, see the{" "}
                    <Link href="/currencies" className="font-semibold text-emerald-dark hover:underline">
                      Currencies
                    </Link>{" "}
                    page.
                  </p>
                )}
              </div>
            </section>

            <section id="corporate-activity" className="bg-sage py-16">
              <div className="mx-auto max-w-[1170px] px-5">
                <h2 className="mb-6 text-2xl font-bold text-ink">Corporate Activity</h2>
                <NewsListGrid articles={merger} groupByDay pageSize={12} />
                <p className="mt-10 text-center text-xs text-muted">Headlines belong to their publishers. Nothing here is advice or a recommendation to trade.</p>
              </div>
            </section>
          </>
        )}
      </SideAdZone>
    </>
  );
}
