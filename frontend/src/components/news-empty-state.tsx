import { Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shown when the news API returns nothing (provider down, key not configured, rate-limited).
 *  Visitors get a neutral message; the setup hint only appears in `next dev`. */
export function NewsEmptyState({ className }: { className?: string }) {
  return (
    <div role="status" className={cn("mx-auto max-w-xl rounded-2xl border border-dashed border-line bg-white p-10 text-center text-sm text-muted", className)}>
      <Newspaper className="mx-auto mb-3 h-6 w-6" aria-hidden="true" />
      <p className="font-display text-lg font-bold text-ink">Headlines are temporarily unavailable.</p>
      <p className="mt-1">Our news provider isn&apos;t responding right now. Please check back in a few minutes.</p>
      {process.env.NODE_ENV === "development" && (
        <p className="mt-4 text-xs">
          Dev note: add a real <code>NEWSDATA_API_KEY</code> (newsdata.io) or <code>FINNHUB_API_KEY</code> (finnhub.io) to{" "}
          <code>backend/.env</code> to show live headlines.
        </p>
      )}
    </div>
  );
}
