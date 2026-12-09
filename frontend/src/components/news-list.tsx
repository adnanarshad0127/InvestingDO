import { ExternalLink } from "lucide-react";
import type { NewsItem } from "@/lib/api";

const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

function ago(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
  return `${when.format(d)} UTC`;
}

/** Headline cards. Every item links out to the publisher; we show our own summary line only if the provider gave one. */
export function NewsList({ items, columns = 3 }: { items: NewsItem[]; columns?: 2 | 3 }) {
  return (
    <ul data-fx="stagger" className={columns === 3 ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-6 sm:grid-cols-2"}>
      {items.map((n) => (
        <li key={n.id}>
          <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-6 transition-shadow hover:shadow-lift">
            <p className="flex items-center justify-between gap-3 text-xs text-muted">
              <span className="rounded-full border border-line px-3 py-1 font-bold uppercase tracking-wider text-emerald-dark">{n.category}</span>
              <time dateTime={n.published_at ?? undefined}>{ago(n.published_at)}</time>
            </p>
            <h3 className="mt-4 text-lg font-bold leading-snug">
              <a href={n.url} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-emerald-dark">
                {n.headline}
              </a>
            </h3>
            {n.summary && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{n.summary}</p>}
            <p className="mt-auto flex items-center gap-1.5 pt-5 text-xs font-semibold text-muted">
              {n.source}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </p>
          </article>
        </li>
      ))}
    </ul>
  );
}
