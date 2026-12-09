import { Accent } from "@/components/fx-text";
import { PageHero } from "@/components/page-hero";
import { MarketTicker } from "@/components/market/market-ticker";
import { JsonLd } from "@/components/json-ld";
import { AverageBars, DataNote, IndexCards, MarketPanel, MarketShell, MarketStatus, QuoteTable, StaleNotice, Unavailable } from "@/components/market/market-ui";
import { TvStockHeatmap } from "@/components/market/tv-panels";
import { getMarketSafe, type StocksData } from "@/lib/api";
import { rankedCount } from "@/lib/market-labels";
import { pageMetadata, pageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const DESCRIPTION = "Top gainers and losers, most active stocks, 52-week highs and lows, a one-month S&P 500 heat map, sector performance and upcoming earnings.";
export const metadata = pageMetadata({ title: "Stock Market Movers, Sectors and Earnings", description: DESCRIPTION, path: "/stocks" });

export default async function StocksPage() {
  const res = await getMarketSafe<StocksData>("stocks");
  const ok = !!res?.meta.available;
  const d = res?.data;
  const asOf = res?.meta.as_of;
  const byChange = d ? rankedCount(d.rows, "change_pct") : 0;
  const byVolume = d ? rankedCount(d.rows, "volume") : 0;

  return (
    <>
      <JsonLd
        data={pageSchema({ name: "Stocks", description: DESCRIPTION, path: "/stocks", crumbs: [{ name: "Home", path: "/" }, { name: "Stocks", path: "/stocks" }] })}
      />
      <MarketTicker kind="stocks" />
      <PageHero crumb="Stocks" eyebrow="Markets" title={<>Stocks <Accent>at a glance</Accent></>} lede="Who is rising, who is falling, and where the volume is.">
        {res && <MarketStatus meta={res.meta} openLabel="US market open" closedLabel="US market closed" />}
      </PageHero>
      <MarketShell>
        {ok && d && (
          <>
            <StaleNotice meta={res?.meta} />
            <IndexCards rows={d.indices} />
          </>
        )}

        {/* The heat map comes straight from TradingView, so it shows even when our own price data is unavailable. */}
        <MarketPanel title="S&P 500 heat map: the last month" note="Each tile is a company: bigger tiles are bigger companies, and the colour is the % change over the past month (green up, red down). Click a tile to zoom in. Provided by TradingView.">
          <TvStockHeatmap />
        </MarketPanel>

        {!ok || !d ? (
          <Unavailable what="Stock prices" />
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <QuoteTable
                title="Top gainers"
                rows={d.gainers}
                cols={["spark", "price", "pct"]}
                bars
                asOf={asOf}
                note={`Ranked by today's % change among the ${byChange} large US stocks tracked here, not the whole market.`}
              />
              <QuoteTable
                title="Top losers"
                rows={d.losers}
                cols={["spark", "price", "pct"]}
                bars
                asOf={asOf}
                note={`Ranked by today's % change among the ${byChange} large US stocks tracked here, not the whole market.`}
              />
            </div>
            <QuoteTable
              title="Most active by volume"
              rows={d.most_active}
              cols={["spark", "price", "pct", "volume"]}
              asOf={asOf}
              note={`Highest share volume among the ${byVolume} large US stocks tracked here. The bar compares each one with the busiest.`}
            />
            <div className="grid gap-6 lg:grid-cols-2">
              <QuoteTable
                title="Near the 52-week high"
                rows={d.near_52w_high}
                cols={["price", "range52"]}
                asOf={asOf}
                empty="No tracked stock is within 5% of its 52-week high right now."
                note="Within 5% of the 52-week high, among the stocks tracked here. The dot shows where the price sits between the year's low and high."
              />
              <QuoteTable
                title="Near the 52-week low"
                rows={d.near_52w_low}
                cols={["price", "range52"]}
                asOf={asOf}
                empty="No tracked stock is within 5% of its 52-week low right now."
                note="Within 5% of the 52-week low, among the stocks tracked here. The dot shows where the price sits between the year's low and high."
              />
            </div>
            <AverageBars asOf={asOf} label="Average move by sector" rows={d.sectors.map((s) => ({ name: s.sector, value: s.avg_change_pct, count: s.count }))} />
            {d.earnings.length > 0 && (
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-mkt-panel">
                <h3 className="border-b border-white/10 bg-mkt-head px-5 py-3.5 font-display text-base font-bold text-mkt-text">Upcoming earnings</h3>
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <caption className="sr-only">Upcoming company earnings reports</caption>
                    <thead>
                      <tr className="text-xs uppercase tracking-wider text-mkt-muted">
                        <th scope="col" className="px-5 py-3 font-bold">Symbol</th>
                        <th scope="col" className="px-3 py-3 font-bold">Date</th>
                        <th scope="col" className="px-3 py-3 font-bold">Time</th>
                        <th scope="col" className="px-5 py-3 text-right font-bold">EPS estimate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.earnings.slice(0, 15).map((e) => (
                        <tr key={`${e.symbol}-${e.date}`} className="border-t border-white/10">
                          <th scope="row" className="px-5 py-3 text-left font-semibold text-mkt-text">{e.symbol}</th>
                          <td className="px-3 py-3">{e.date}</td>
                          <td className="px-3 py-3 text-mkt-muted">{e.hour === "bmo" ? "Before open" : e.hour === "amc" ? "After close" : e.hour || "-"}</td>
                          <td className="px-5 py-3 text-right tabular-nums">{typeof e.eps_estimate === "number" ? e.eps_estimate.toFixed(2) : "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            <DataNote />
          </>
        )}
      </MarketShell>
    </>
  );
}
