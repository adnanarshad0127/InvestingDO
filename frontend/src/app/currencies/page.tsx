import { Accent } from "@/components/fx-text";
import { PageHero } from "@/components/page-hero";
import { JsonLd } from "@/components/json-ld";
import { MarketTicker } from "@/components/market/market-ticker";
import { MarketPanel, MarketShell } from "@/components/market/market-ui";
import { TvChart, TvCrossRates, TvHeatMap, TvPairOverview } from "@/components/market/tv-panels";
import { pageMetadata, pageSchema } from "@/lib/seo";

const DESCRIPTION = "Live forex prices for the major currency pairs: one-month trend charts, a currency strength heat map, an interactive candlestick chart and cross rates.";
export const metadata = pageMetadata({ title: "Live Forex Rates, Chart and Cross Rates", description: DESCRIPTION, path: "/currencies" });

export default function CurrenciesPage() {
  return (
    <>
      <JsonLd data={pageSchema({ name: "Currencies", description: DESCRIPTION, path: "/currencies", crumbs: [{ name: "Home", path: "/" }, { name: "Currencies", path: "/currencies" }] })} />
      <MarketTicker kind="currencies" />
      <PageHero crumb="Currencies" eyebrow="Markets" title={<>Currencies and <Accent>forex rates</Accent></>} lede="See where the major pairs have been heading, then open a chart of any of them." />
      <MarketShell>
        {/* 1. A trend on arrival: pick a pair, see a month of price. */}
        <MarketPanel title="Major pairs: the last month" note="Choose a pair to see its chart. Use the buttons under the chart for a day, a month, a year or longer.">
          <TvPairOverview />
        </MarketPanel>

        {/* 2. Which currencies are strong or weak. Full width: the grid needs about 700px. */}
        <MarketPanel title="Currency strength" note="Each square compares the currency on the left with the one on top. Green means the one on the left gained against it, red means it lost.">
          <TvHeatMap />
        </MarketPanel>

        {/* 3. The deep-dive chart. */}
        <MarketPanel title="Chart" note="Candlesticks with indicators. Change the symbol with the search box inside the chart.">
          <TvChart tone="dark" />
        </MarketPanel>

        {/* 4. Exact numbers for anyone who wants them. Closed until opened, so the widget loads only on request. */}
        <details className="group overflow-hidden rounded-2xl border border-white/10 bg-mkt-panel">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-mkt-head px-5 py-3.5 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block font-display text-base font-bold text-mkt-text">Cross rates table</span>
              <span className="mt-1 block text-xs text-mkt-muted">Exact rates for every pair of the eight major currencies.</span>
            </span>
            <span className="shrink-0 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-mkt-text group-open:hidden">Show</span>
            <span className="hidden shrink-0 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-mkt-text group-open:inline">Hide</span>
          </summary>
          <div className="p-2 sm:p-3">
            <TvCrossRates />
          </div>
        </details>

        <p className="text-center text-xs leading-relaxed text-mkt-muted">Charts and rates are provided by TradingView and may be delayed. For information only, not a trading signal or advice.</p>
      </MarketShell>
    </>
  );
}
