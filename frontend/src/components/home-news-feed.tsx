import { getNews } from "@/lib/api";
import { ButtonLink } from "@/components/button-link";
import { Accent } from "@/components/fx-text";
import { NewsEmptyState } from "@/components/news-empty-state";
import { NewsThumbnail } from "@/components/news-thumbnail";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { TimeAgo } from "@/components/time-ago";

function Heading() {
  return (
    <Reveal>
      <SectionHeading eyebrow="Market news" title={<span id="news-heading">Latest <Accent>headlines</Accent></span>} lede="Headlines from the publishers, linked to their original pages." />
    </Reveal>
  );
}

/**
 * Latest headlines for the homepage. This is a Server Component that reads the real news API (the backend's stored copy,
 * refreshed in the background), so it never waits on a news provider.
 * Timestamps go through <TimeAgo>, so server HTML and hydrated HTML always match.
 */
export async function HomeNewsFeed() {
  const articles = await getNews({ category: "forex", limit: 5 });

  return (
    <section id="latest-news" className="bg-sage py-24" aria-labelledby="news-heading">
      <div className="mx-auto max-w-[1170px] px-5">
        <Heading />
        <div className="mt-14">
          {articles.length === 0 ? (
            <NewsEmptyState />
          ) : (
            <>
              <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white px-3 sm:px-5">
                {articles.map((article) => (
                  <li key={article.id}>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="group flex gap-4 px-1 py-4 transition-colors hover:bg-sage/60"
                    >
                      <NewsThumbnail src={article.image} source={article.source} className="h-[84px] w-28 rounded-lg sm:h-[104px] sm:w-[168px]" />
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-dark">{article.source}</span>
                          <TimeAgo unixSeconds={article.datetime} className="text-[11px] text-muted" />
                        </div>
                        <h3 className="mb-1 line-clamp-2 text-[14px] font-bold leading-snug text-ink transition-colors group-hover:text-emerald-dark">{article.headline}</h3>
                        {article.summary && <p className="hidden text-[12px] leading-snug text-muted sm:line-clamp-2">{article.summary}</p>}
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-10 text-center">
                <ButtonLink href="/news" variant="dark">
                  More news
                </ButtonLink>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/** Suspense fallback with the same footprint, so the page does not jump when headlines stream in. */
export function HomeNewsFeedSkeleton() {
  return (
    <section className="bg-sage py-24" aria-hidden="true">
      <div className="mx-auto max-w-[1170px] px-5">
        <Heading />
        <div className="mt-14 flex flex-col divide-y divide-line rounded-2xl border border-line bg-white px-3 sm:px-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex gap-4 px-1 py-4">
              <div className="h-[84px] w-28 shrink-0 animate-pulse rounded-lg bg-sage-deep sm:h-[104px] sm:w-[168px]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 animate-pulse bg-sage-deep" />
                <div className="h-4 w-full animate-pulse bg-sage-deep" />
                <div className="h-4 w-2/3 animate-pulse bg-sage-deep" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
