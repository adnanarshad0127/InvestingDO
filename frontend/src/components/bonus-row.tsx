"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { Bonus } from "@/lib/api";
import { formatDate } from "@/lib/broker-format";
import { checkedStatus, expiryStatus } from "@/lib/freshness";
import { ApplyButton } from "./apply-button";
import { BrokerLogo } from "./broker-logo";
import { SampleBadge } from "./sample-badge";
import { cn } from "@/lib/utils";

/** Column layout shared by the header line on the Bonuses page and every row, so they always line up (desktop only). */
export const BONUS_GRID_WITH_BROKER = "lg:grid-cols-[132px_minmax(0,1.3fr)_minmax(0,1fr)_112px_20px]";
export const BONUS_GRID_NO_BROKER = "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_112px_20px]";

/** Terms shown on the closed row (desktop): the first two carry the headline numbers. */
const PREVIEW_TERMS = 2;

/**
 * One offer as a slim row that opens to show the whole story: summary, every condition, when it was checked
 * and where it came from. Closed rows stay about 70px tall, so 20+ offers fit on a couple of screens.
 * Used on the Bonuses page and in the "Promotions" section of each broker's review page
 * (`showBroker` off there: the broker is already the subject of the page).
 */
export function BonusRow({
  b,
  showBroker = true,
  defaultOpen = false,
  headingLevel = 3,
}: {
  b: Bonus;
  showBroker?: boolean;
  defaultOpen?: boolean;
  /** 2 on the Bonuses page (the rows sit directly under the page's h1), 3 inside a broker review (under its "promotions" h2). */
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const checked = checkedStatus(b.last_verified_on);
  const expiry = expiryStatus(b.expires_on);
  const expiresOn = formatDate(b.expires_on);
  const checkedOn = formatDate(b.last_verified_on);
  const grid = showBroker ? BONUS_GRID_WITH_BROKER : BONUS_GRID_NO_BROKER;

  return (
    <article className="overflow-hidden rounded-xl border border-sage-deep bg-white shadow-soft">
      <Heading>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-sage/50 sm:gap-4 sm:px-5 lg:grid", grid)}
        >
          {showBroker && (
            <span className="hidden sm:block sm:w-[132px] sm:shrink-0 lg:w-auto">
              <BrokerLogo name={b.broker_name} slug={b.broker_slug ?? undefined} size="sm" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.65rem] font-bold uppercase tracking-wider">
              {showBroker && <span className="text-muted">{b.broker_name}</span>}
              <span className="rounded-full border border-line px-2 py-0.5 text-emerald-dark">{b.bonus_type}</span>
              {b.is_sample && <SampleBadge />}
            </span>
            <span className="mt-1 block font-display text-[0.95rem] font-bold leading-snug text-ink sm:text-base">{b.headline}</span>
          </span>
          <span className="hidden min-w-0 space-y-0.5 text-xs leading-snug lg:block">
            {b.terms.slice(0, PREVIEW_TERMS).map((t) => (
              <span key={t.label} className="line-clamp-2 block">
                <span className="text-muted">{t.label}: </span>
                <span className="font-medium text-ink">{t.value}</span>
              </span>
            ))}
          </span>
          <span className="hidden text-right text-xs leading-snug text-muted sm:block lg:text-left" suppressHydrationWarning>
            <span className={cn("block", expiry && (expiry.urgent || expiry.ended) && "font-semibold text-ink")}>{expiry ? expiry.text : "No end date"}</span>
            <span className="block">{checked.state === "unchecked" ? "Not date-checked" : `Checked ${checkedOn}`}</span>
          </span>
          <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
      </Heading>

      {/* Always in the page, only hidden while closed: the summary, the conditions and the links are then part of the
          HTML that search engines read, instead of existing only after a click. */}
      <div id={panelId} hidden={!open} className="border-t border-line px-4 pb-5 pt-4 sm:px-5">
        {b.summary && <p className="max-w-3xl text-sm leading-relaxed text-muted">{b.summary}</p>}
        {b.terms.length > 0 && (
          <dl className="mt-4 grid gap-x-10 md:grid-cols-2">
            {b.terms.map((t) => (
              <div key={t.label} className="border-b border-line py-2.5 text-sm">
                <dt className="text-xs text-muted">{t.label}</dt>
                <dd className="mt-0.5 font-medium text-ink">{t.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          {b.broker_slug && b.apply_available && (
            <ApplyButton slug={b.broker_slug} name={b.broker_name} source="bonus" detail={b.headline} className="px-5 py-2.5">
              Claim offer
            </ApplyButton>
          )}
          {showBroker && b.broker_slug && (
            <Link href={`/brokers/${b.broker_slug}`} aria-label={`Read review: ${b.broker_name}`} className="text-sm font-semibold text-emerald-dark underline-offset-4 hover:underline">
              Read review
            </Link>
          )}
          {b.source_url && (
            <a
              href={b.source_url}
              target="_blank"
              rel="noopener nofollow"
              aria-label={`Offer terms: ${b.headline} (opens in a new tab)`}
              className="inline-flex items-center gap-1.5 text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Offer terms <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          <p className="text-xs text-muted sm:ml-auto sm:text-right" suppressHydrationWarning>
            {expiry ? (
              <span className={expiry.urgent || expiry.ended ? "font-semibold text-ink" : undefined}>
                {expiry.text} ({expiresOn}){expiry.ended ? ". Check the broker's site for what replaced it" : ""}.{" "}
              </span>
            ) : null}
            {checked.text}.
          </p>
        </div>
      </div>
    </article>
  );
}
