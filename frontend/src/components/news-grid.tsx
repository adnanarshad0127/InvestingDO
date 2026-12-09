import Link from "next/link";
import { getNews } from "@/lib/api";
import { NewsCard } from "@/components/news-card";
import { NewsEmptyState } from "@/components/news-empty-state";

/**
 * Picture-led headline cards. `compact` is for a card narrower than the full page (two columns instead of three).
 * The articles come from the backend's stored copy, which a background job keeps fresh, so this never waits on a provider.
 */
export async function NewsGrid({ category = "general", compact = false }: { category?: string; compact?: boolean }) {
  const fetched = await getNews({ category, limit: compact ? 4 : 6 });
  // Whole rows only. A card left alone on the last row (3 stories in two columns, say) leaves a hole beside it and makes
  // this panel much taller than the widget next to it. Compact is two columns, the full width is three.
  const columns = compact ? 2 : 3;
  const articles = fetched.length > columns ? fetched.slice(0, fetched.length - (fetched.length % columns)) : fetched;

  if (articles.length === 0) {
    return <NewsEmptyState />;
  }

  return (
    <div>
      <div className={compact ? "grid grid-cols-1 gap-5 sm:grid-cols-2" : "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"}>
        {articles.map((item) => (
          <NewsCard key={`${item.id}-${item.url}`} item={item} />
        ))}
      </div>
      <div className="mt-6 text-right">
        <Link href="/news" className="text-sm font-semibold text-emerald-dark transition-colors hover:text-ink">
          View all news →
        </Link>
      </div>
    </div>
  );
}

/** Suspense fallback with the same footprint, so charts paint first and the news fills in without a jump. */
export function NewsGridSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden="true" className={compact ? "grid grid-cols-1 gap-5 sm:grid-cols-2" : "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"}>
      {Array.from({ length: compact ? 4 : 6 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="aspect-[16/9] w-full animate-pulse bg-sage-deep" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/2 animate-pulse bg-sage-deep" />
            <div className="h-4 w-full animate-pulse bg-sage-deep" />
            <div className="h-4 w-2/3 animate-pulse bg-sage-deep" />
          </div>
        </div>
      ))}
    </div>
  );
}
