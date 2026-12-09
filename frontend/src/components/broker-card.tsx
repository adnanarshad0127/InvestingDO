import Link from "next/link";
import { Star } from "lucide-react";
import type { Broker } from "@/lib/api";
import { formatPips, formatUsd, dash, leverageHeadline } from "@/lib/broker-format";
import { checkedStatus } from "@/lib/freshness";
import { ApplyButton } from "./apply-button";
import { BrokerLogo } from "./broker-logo";
import { SampleBadge } from "./sample-badge";
import { cn } from "@/lib/utils";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-semibold text-ink", className)} aria-label={`Rated ${rating} out of 5`}>
      <Star className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
      {rating.toFixed(1)}
      <span className="font-normal text-muted">/ 5</span>
    </span>
  );
}

/** A figure in the card's small grid. Long text is cut to its headline and the rest shows on hover, focus or tap. */
function Fact({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.65rem] font-bold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-bold text-ink">
        {detail ? (
          <span tabIndex={0} className="group relative cursor-help underline decoration-dotted decoration-muted underline-offset-4">
            {value}
            <span className="sr-only">. {detail}</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-56 -translate-x-1/2 rounded-lg bg-forest px-3 py-2 text-left text-xs font-medium normal-case leading-snug tracking-normal text-white shadow-lift group-hover:block group-focus:block"
            >
              {detail}
            </span>
          </span>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

/** One broker in the directory. The partner badge is shown because partners are listed first by default. */
export function BrokerCard({ broker, rank }: { broker: Broker; rank?: number }) {
  const leverage = leverageHeadline(broker.max_leverage);
  const leverageFull = dash(broker.max_leverage);
  const facts = [
    { label: "Min. deposit", value: formatUsd(broker.min_deposit_usd) },
    // The short form hides the small print, so the full text is available as a tooltip and on the review page.
    { label: "Max. leverage", value: leverage, detail: leverageFull !== "-" && leverageFull !== leverage ? leverageFull : undefined },
    { label: "EUR/USD spread", value: formatPips(broker.spread_eurusd_pips) },
  ];
  const checked = checkedStatus(broker.reviewed_on);
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-2xl border bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
        broker.is_partner ? "border-gold/60" : "border-line",
      )}
    >
      <div className="flex items-start gap-4">
        <BrokerLogo name={broker.name} slug={broker.slug} src={broker.logo_path || undefined} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {rank !== undefined && <span className="text-xs font-bold text-muted">#{rank}</span>}
            <h3 className="font-display text-xl font-bold leading-tight">
              <Link href={`/brokers/${broker.slug}`} className="hover:text-emerald-dark">
                {broker.name}
              </Link>
            </h3>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {broker.rating !== null && <Stars rating={broker.rating} />}
            {broker.is_partner && (
              <span className="rounded-full border border-gold/60 bg-gold/15 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-[#8a6a14]">Featured partner</span>
            )}
            {broker.is_sample && <SampleBadge />}
          </div>
        </div>
      </div>

      {broker.tagline && <p className="mt-5 line-clamp-4 min-h-[4.25rem] text-sm leading-relaxed text-muted">{broker.tagline}</p>}

      <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-sage p-4 text-center">
        {facts.map((f) => (
          <Fact key={f.label} {...f} />
        ))}
      </dl>

      {broker.regulators.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Regulators">
          {broker.regulators.slice(0, 4).map((r) => (
            <li key={r} className="rounded-full border border-line px-3 py-1 text-xs text-muted">
              {r}
            </li>
          ))}
        </ul>
      )}

      <p className={cn("mt-4 text-xs", checked.state === "stale" ? "font-semibold text-ink" : "text-muted")} suppressHydrationWarning>
        {checked.text}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
        {broker.apply_available && <ApplyButton slug={broker.slug} name={broker.name} source="card" />}
        <Link
          href={`/brokers/${broker.slug}`}
          className="rounded-full border border-line px-5 py-3 text-[0.8rem] font-bold uppercase tracking-wide text-ink transition-colors hover:border-emerald hover:text-emerald-dark"
        >
          Read review
        </Link>
      </div>
    </article>
  );
}
