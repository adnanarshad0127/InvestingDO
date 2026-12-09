import { TvTickerTape, type TickerKind } from "@/components/market/tv-panels";

const LABELS: Record<TickerKind, string> = {
  currencies: "Currency prices",
  stocks: "Stock index and share prices",
  crypto: "Cryptocurrency prices",
  homeCurrencies: "Major currency pair prices",
  homeStocks: "Stock index and blue-chip share prices",
  homeCrypto: "Prices of the six biggest cryptocurrencies",
};

/**
 * The moving price strip under the header, one per market page. Each page names its own kind, so the strip only
 * ever shows prices that belong to the page (the old strip was the same on every page).
 * Prices come from TradingView's free ticker tape, straight to the visitor's browser: some may be delayed.
 */
export function MarketTicker({ kind, eager = true }: { kind: TickerKind; eager?: boolean }) {
  return (
    <div role="region" aria-label={LABELS[kind]} className="border-b border-white/10 bg-forest">
      <div className="mx-auto max-w-[1330px]">
        <TvTickerTape kind={kind} eager={eager} />
      </div>
    </div>
  );
}

/**
 * A strip that sits inside a section, directly under that section's picture or chart (the homepage):
 * a rounded dark card with a small label on the left (hidden on narrow screens) and the moving prices filling the rest.
 */
export function MarketTickerBar({ kind, label }: { kind: TickerKind; label: string }) {
  return (
    <div
      role="region"
      aria-label={LABELS[kind]}
      className="flex items-stretch overflow-hidden rounded-2xl border border-white/10 bg-mkt-panel shadow-[0_18px_40px_-24px_rgb(0_0_0/0.6)]"
    >
      <p className="hidden shrink-0 items-center gap-2 border-r border-white/10 bg-mkt-head px-5 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-mkt-muted sm:flex">
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald/60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
        </span>
        {label}
      </p>
      <div className="min-w-0 flex-1">
        <TvTickerTape kind={kind} eager={false} />
      </div>
    </div>
  );
}
