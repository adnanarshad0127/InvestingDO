"use client";

import type { ReactNode } from "react";
import { Wrench } from "lucide-react";
import { LeverageCalculator, PipValueCalculator, PositionSizeCalculator, RiskRewardCalculator } from "@/components/academy/calculators";
import { TvCalendar, TvChart, TvCrossRates, TvHeatMap, TvInstrumentCompare, TvPairOverview, TvStockHeatmap } from "@/components/market/tv-panels";
import type { SlideWidget } from "@/content/academy/modules";
import { cn } from "@/lib/utils";
import { CandleBuilder } from "./candle-builder";
import { OrderBook } from "./order-book";

/** The calculators and the calendar are light cards. The deck is dark with white text, so they set their own text colour. */
function LightCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl text-ink", className)}>{children}</div>;
}

/** The tool or live chart shown under a slide, chosen by the slide's `widget.kind`. */
function Tool({ w }: { w: SlideWidget }) {
  switch (w.kind) {
    case "order-book":
      return <OrderBook start={w.start} />;
    case "candle-builder":
      return <CandleBuilder />;
    case "pip-value":
      return <LightCard><PipValueCalculator /></LightCard>;
    case "leverage":
      return <LightCard><LeverageCalculator /></LightCard>;
    case "position-size":
      return <LightCard><PositionSizeCalculator /></LightCard>;
    case "risk-reward":
      return <LightCard><RiskRewardCalculator /></LightCard>;
    case "tv-chart":
      return <TvChart symbol={w.symbol} tone="dark" compact />;
    case "tv-compare":
      return <TvInstrumentCompare />;
    case "tv-overview":
      return <TvPairOverview />;
    case "tv-heatmap":
      return <TvHeatMap />;
    case "tv-cross-rates":
      return <TvCrossRates />;
    case "tv-stock-heatmap":
      return <TvStockHeatmap />;
    case "tv-calendar":
      return (
        <LightCard className="bg-white p-2">
          <TvCalendar height={480} />
        </LightCard>
      );
    default:
      // A tool that is planned but not built yet (for example the market clock): say so instead of leaving a gap.
      return (
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-white/25 p-5 text-sm text-white/80">
          <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
          <p>An interactive tool for this slide is on its way. The slide makes sense without it.</p>
        </div>
      );
  }
}

export function WidgetSlot({ widget }: { widget: SlideWidget }) {
  return (
    <div className="mt-8 border-t border-white/10 pt-6">
      <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="rounded-full bg-emerald px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-forest">Try it</span>
        <span className="font-semibold text-white">{widget.hint}</span>
      </p>
      <Tool w={widget} />
    </div>
  );
}
