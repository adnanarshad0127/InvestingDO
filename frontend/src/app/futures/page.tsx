import { PageHero } from "@/components/page-hero";
import { JsonLd } from "@/components/json-ld";
import { DataNote, MarketShell, MarketStatus, QuoteTable, StaleNotice, Unavailable } from "@/components/market/market-ui";
import { getMarketSafe, type FuturesData } from "@/lib/api";
import { pageMetadata, pageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const DESCRIPTION = "Futures prices for stock indices, energy, metals and agriculture, grouped by market and updated through the day, with each contract's price and daily change.";
export const metadata = pageMetadata({ title: "Futures Prices: Indices, Energy and Metals", description: DESCRIPTION, path: "/futures" });

export default async function FuturesPage() {
  const res = await getMarketSafe<FuturesData>("futures");
  const d = res?.data;
  const ok = !!res?.meta.available && !!d;
  const asOf = res?.meta.as_of;

  return (
    <>
      <JsonLd data={pageSchema({ name: "Futures", description: DESCRIPTION, path: "/futures", crumbs: [{ name: "Home", path: "/" }, { name: "Futures", path: "/futures" }] })} />
      <PageHero crumb="Futures" eyebrow="Markets" title="Futures" lede="Indices, energy, metals and farm goods, grouped by market.">
        {res && <MarketStatus meta={res.meta} openLabel="Futures trading" closedLabel="Futures market closed" />}
      </PageHero>
      <MarketShell>
        {!ok || !d ? (
          <Unavailable what="Futures prices" />
        ) : (
          <>
            <StaleNotice meta={res?.meta} />
            <div className="grid gap-6 lg:grid-cols-2">
              {d.groups.map((g) => (
                <QuoteTable key={g.group} title={g.group} rows={g.rows} cols={["spark", "price", "change", "pct"]} bars asOf={asOf} />
              ))}
            </div>
            <DataNote />
          </>
        )}
      </MarketShell>
    </>
  );
}
