import { PageHero } from "@/components/page-hero";
import { JsonLd } from "@/components/json-ld";
import { AverageBars, DataNote, IndexCards, MarketPanel, MarketShell, MarketStatus, QuoteTable, StaleNotice, Unavailable } from "@/components/market/market-ui";
import { TvEtfHeatmap } from "@/components/market/tv-panels";
import { getMarketSafe, type EtfsData } from "@/lib/api";
import { rankedCount } from "@/lib/market-labels";
import { pageMetadata, pageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const DESCRIPTION = "Exchange-traded funds by asset class: a one-month heat map, the day's leaders and laggards, and how each asset class is moving through the day.";
export const metadata = pageMetadata({ title: "ETF Heat Map, Leaders and Laggards", description: DESCRIPTION, path: "/etfs" });

export default async function EtfsPage() {
  const res = await getMarketSafe<EtfsData>("etfs");
  const d = res?.data;
  const ok = !!res?.meta.available && !!d;
  const asOf = res?.meta.as_of;
  const byChange = d ? rankedCount(d.rows, "change_pct") : 0;

  return (
    <>
      <JsonLd data={pageSchema({ name: "ETFs", description: DESCRIPTION, path: "/etfs", crumbs: [{ name: "Home", path: "/" }, { name: "ETFs", path: "/etfs" }] })} />
      <PageHero crumb="ETFs" eyebrow="Markets" title="ETFs by asset class" lede="Funds that track indices, sectors, bonds and commodities.">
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
        <MarketPanel title="ETF heat map: the last month" note="Each tile is a fund grouped by asset class: bigger tiles trade more, and the colour is the % change over the past month (green up, red down). Click a tile to zoom in. Provided by TradingView.">
          <TvEtfHeatmap />
        </MarketPanel>

        {!ok || !d ? (
          <Unavailable what="ETF prices" />
        ) : (
          <>
            <div className="grid gap-6 lg:grid-cols-2">
              <QuoteTable title="Leaders" rows={d.leaders} cols={["spark", "price", "pct"]} bars asOf={asOf} note={`Biggest one-day gains among the ${byChange} ETFs tracked here.`} />
              <QuoteTable title="Laggards" rows={d.laggards} cols={["spark", "price", "pct"]} bars asOf={asOf} note={`Biggest one-day falls among the ${byChange} ETFs tracked here.`} />
            </div>
            <AverageBars unit="ETFs" asOf={asOf} label="Average move by asset class" rows={d.asset_classes.map((a) => ({ name: a.asset_class, value: a.avg_change_pct, count: a.count }))} />
            <QuoteTable title={`All ${d.rows.length} tracked ETFs`} rows={d.rows} cols={["sector", "spark", "price", "pct", "volume"]} asOf={asOf} />
            <DataNote />
          </>
        )}
      </MarketShell>
    </>
  );
}
