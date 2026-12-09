import { PageHero } from "@/components/page-hero";
import { CorrelationTool } from "@/components/market/correlation-tool";
import { Panel, TvCalendar, TvChart } from "@/components/market/tv-panels";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Analysis tools for members", description: "Members' tools: currency correlation, an interactive chart and an economic calendar.", path: "/analysis", noindex: true });

export default function AnalysisPage() {
  return (
    <>
      <PageHero crumb="Analysis" eyebrow="Members" title="Analysis tools" lede="A correlation check, a full chart and the economic calendar, in one place." />
      <section className="bg-sage py-16">
        <div className="mx-auto max-w-[1170px] space-y-8 px-5">
          <Panel title="Currency correlation" note="How closely do two pairs move together? Useful for spotting trades that are really the same bet.">
            <div className="p-3 sm:p-4">
              <CorrelationTool />
            </div>
          </Panel>
          <Panel title="Chart">
            <TvChart symbol="FX:EURUSD" />
          </Panel>
          <Panel title="Economic calendar" note="Provided by TradingView.">
            <TvCalendar />
          </Panel>
          <p className="text-center text-xs text-muted">For information only. Nothing here is a trading signal, advice or a recommendation.</p>
        </div>
      </section>
    </>
  );
}
