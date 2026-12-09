import Link from "next/link";
import { Accent } from "@/components/fx-text";
import { PageHero } from "@/components/page-hero";
import { JsonLd } from "@/components/json-ld";
import { MarketTicker } from "@/components/market/market-ticker";
import { MarketPanel, MarketShell } from "@/components/market/market-ui";
import { TvCryptoHeatmap, TvCryptoScreener } from "@/components/market/tv-panels";
import { pageMetadata, pageSchema } from "@/lib/seo";

const DESCRIPTION = "A one-month crypto heat map of the biggest coins and a market table ranked by market cap, with prices, 24-hour volume and price change.";
export const metadata = pageMetadata({ title: "Crypto Heat Map and Top Coins by Market Cap", description: DESCRIPTION, path: "/crypto" });

export default function CryptoPage() {
  return (
    <>
      <JsonLd data={pageSchema({ name: "Crypto", description: DESCRIPTION, path: "/crypto", crumbs: [{ name: "Home", path: "/" }, { name: "Crypto", path: "/crypto" }] })} />
      <MarketTicker kind="crypto" />
      <PageHero crumb="Crypto" eyebrow="Markets" title={<>Crypto <Accent>at a glance</Accent></>} lede="See which coins led or lagged over the last month, then check the biggest ones by market cap." />
      <MarketShell>
        {/* 1. The bird's-eye view. Full width and tall: the tiles need room to be readable. */}
        <MarketPanel
          title="Crypto heat map: the last month"
          note="Each tile is a coin: bigger tiles are bigger coins by market cap, and the colour is the % change over the past month (green up, red down). Click a tile to zoom in. Provided by TradingView."
        >
          <TvCryptoHeatmap />
        </MarketPanel>

        {/* 2. The same coins as a table, to compare size and volume against the colours above. */}
        <MarketPanel
          title="Top coins by market cap"
          note="Ranked by market cap. Compare each coin's 24-hour volume with its price change, and use the tabs above the table for performance and technical views. On a phone, scroll the table sideways."
        >
          <TvCryptoScreener />
        </MarketPanel>

        <div className="space-y-3 text-center text-xs leading-relaxed text-mkt-muted">
          <p>
            <strong className="font-semibold text-mkt-text">Crypto is highly volatile.</strong> Prices can fall fast and you can lose all of the money you put in. Charts and prices are provided by TradingView and may be delayed. For information only,
            not a trading signal or advice.
          </p>
          <p>
            Thinking about trading it?{" "}
            <Link href="/brokers" className="font-semibold text-emerald underline underline-offset-4 hover:text-white">
              Compare brokers by fees and regulation
            </Link>{" "}
            first.
          </p>
        </div>
      </MarketShell>
    </>
  );
}
