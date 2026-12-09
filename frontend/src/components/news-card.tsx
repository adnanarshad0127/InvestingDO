import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NewsArticle } from "@/lib/api";
import { NewsThumbnail } from "@/components/news-thumbnail";
import { TimeAgo } from "@/components/time-ago";

export type NewsCardVariant = "feature" | "card" | "row";

function Meta({ item }: { item: NewsArticle }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
      {item.source && <span className="font-semibold text-ink">{item.source}</span>}
      {item.source && <span aria-hidden="true">•</span>}
      <TimeAgo unixSeconds={item.datetime} />
    </div>
  );
}

const LINK = { target: "_blank", rel: "noopener noreferrer nofollow" } as const;

/**
 * One story, three shapes:
 *  - `feature`: big picture beside a large headline and a longer summary (the lead story)
 *  - `card`: picture on top, then source, headline and a two-line summary (grids)
 *  - `row`: headline and summary on the left, a small picture on the right (dense lists)
 */
export function NewsCard({ item, variant = "card", showSummary = true, className }: { item: NewsArticle; variant?: NewsCardVariant; showSummary?: boolean; className?: string }) {
  const summary = showSummary ? item.summary.trim() : "";

  if (variant === "feature") {
    return (
      <a href={item.url} {...LINK} className={cn("group grid overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-colors hover:border-emerald/60 md:grid-cols-5", className)}>
        <NewsThumbnail src={item.image} source={item.source} className="aspect-[16/9] w-full md:col-span-3 md:aspect-auto md:h-full md:min-h-[19rem]" />
        <div className="flex flex-col justify-center gap-3 p-5 md:col-span-2 md:p-8">
          <Meta item={item} />
          <h3 className="line-clamp-4 text-xl font-bold leading-snug text-ink transition-colors group-hover:text-emerald-dark md:text-2xl">{item.headline}</h3>
          {summary && <p className="line-clamp-4 text-sm leading-relaxed text-muted">{summary}</p>}
          <span className="mt-1 inline-flex items-center text-sm font-semibold text-emerald-dark">
            Read article <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </a>
    );
  }

  if (variant === "row") {
    return (
      <a href={item.url} {...LINK} className={cn("group flex items-start gap-4 py-4", className)}>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Meta item={item} />
          <h3 className="line-clamp-3 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-emerald-dark">{item.headline}</h3>
          {summary && <p className="hidden text-[13px] leading-snug text-muted sm:line-clamp-2">{summary}</p>}
        </div>
        <NewsThumbnail src={item.image} source={item.source} className="h-20 w-28 rounded-lg sm:h-24 sm:w-36" />
      </a>
    );
  }

  return (
    <a href={item.url} {...LINK} className={cn("group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-colors hover:border-emerald/60", className)}>
      <NewsThumbnail src={item.image} source={item.source} className="aspect-[16/9] w-full" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Meta item={item} />
        <h3 className="line-clamp-3 text-[15px] font-bold leading-snug text-ink transition-colors group-hover:text-emerald-dark">{item.headline}</h3>
        {summary && <p className="line-clamp-2 text-[13px] leading-snug text-muted">{summary}</p>}
        <span className="mt-auto inline-flex items-center pt-1 text-xs font-semibold text-emerald-dark">
          Read article <ArrowUpRight className="ml-1 h-3 w-3" aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}
