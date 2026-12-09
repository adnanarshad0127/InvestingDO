import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { BannerSlot } from "@/components/banner-slot";
import { SideAdZone } from "@/components/side-ads";
import { JsonLd } from "@/components/json-ld";
import { NewsList } from "@/components/news-list";
import { getNewsSafe } from "@/lib/api";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const DESCRIPTION = "Headlines from financial publishers on forex, stocks, gold and crypto, each linked to the original article.";
export const metadata = pageMetadata({ title: "Market news and headlines", description: DESCRIPTION, path: "/news" });

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "forex", label: "Forex" },
  { id: "stocks", label: "Stocks" },
  { id: "gold", label: "Gold" },
  { id: "crypto", label: "Crypto" },
  { id: "general", label: "General" },
  { id: "merger", label: "Mergers" },
];

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.category) ? sp.category[0] : sp.category;
  const category = CATEGORIES.some((c) => c.id === raw) ? (raw as string) : "all";
  const items = await getNewsSafe(category, 30);

  return (
    <>
      <JsonLd data={pageSchema({ type: "CollectionPage", name: "Market news", description: DESCRIPTION, path: "/news", crumbs: [{ name: "Home", path: "/" }, { name: "News", path: "/news" }] })} />
      <PageHero crumb="News" eyebrow="Markets" title="Market news" lede="Headlines from the publishers. We link to the original article and add nothing of our own." />
      {/* Advertising: a strip above the headlines (config/banners.ts, slot "news-wide"). */}
      <BannerSlot name="news-wide" band="bg-white" />
      <SideAdZone startAt={0}>
        <section className="bg-sage py-16">
          <div className="mx-auto max-w-[1170px] px-5">
            <nav aria-label="News categories" className="mb-10 flex flex-wrap gap-2.5">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.id}
                  href={c.id === "all" ? "/news" : `/news?category=${c.id}`}
                  aria-current={c.id === category ? "page" : undefined}
                  className={cn("rounded-full px-5 py-2.5 text-sm font-semibold transition-colors", c.id === category ? "bg-forest text-white" : "bg-white text-muted hover:text-ink")}
                >
                  {c.label}
                </Link>
              ))}
            </nav>
            {items.length ? (
              <NewsList items={items} />
            ) : (
              <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-line bg-white p-10 text-center">
                <h2 className="font-display text-xl font-bold">No headlines to show</h2>
                <p className="mt-2 text-sm text-muted">The news feed is switched off or has not loaded yet. Please check again shortly.</p>
              </div>
            )}
            <p className="mt-10 text-center text-xs text-muted">Headlines belong to their publishers. Nothing here is advice or a recommendation to trade.</p>
          </div>
        </section>
      </SideAdZone>
    </>
  );
}
