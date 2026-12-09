import { m1 } from "./m1";
import { m2 } from "./m2";
import { m3 } from "./m3";
import type { ModuleContent, Phase, RoadmapEntry } from "./types";

export type { ArtKey, Level, ModuleContent, Phase, RoadmapEntry, Slide, SlideImage, SlideWidget, WidgetKind } from "./types";

/** Two right answers out of three counts as passing a checkpoint. */
export const PASS_MARK = 2;

export const PHASES: Phase[] = [
  { n: 1, name: "Foundations & Market Mechanics", level: "beginner", label: "Beginner", blurb: "What a market is, what you can trade in it, and how to read the screen." },
  { n: 2, name: "Analytical Frameworks", level: "intermediate", label: "Intermediate", blurb: "The tools traders use to judge where price may be heading, and their limits." },
  { n: 3, name: "Execution & Risk Management", level: "professional", label: "Professional", blurb: "Placing orders, sizing positions and following a plan. This is where capital is protected." },
];

/** All twelve modules, in order. A module with written slides (see MODULES) is open; the rest show as "coming soon". */
export const ROADMAP: RoadmapEntry[] = [
  { id: "m1", number: 1, phase: 1, title: "Market Anatomy", topics: "Order books, bids vs. asks, market makers" },
  { id: "m2", number: 2, phase: 1, title: "Instrument Deep-Dive", topics: "Stocks vs. ETFs vs. currencies/forex" },
  { id: "m3", number: 3, phase: 1, title: "Reading the Screen", topics: "Line vs. candlestick anatomy, volume bars" },
  { id: "m4", number: 4, phase: 1, title: "Market Timezones & Liquidity", topics: "Asian, European and US sessions" },
  { id: "m5", number: 5, phase: 2, title: "Price Action 101", topics: "Support, resistance, trendlines, channels" },
  { id: "m6", number: 6, phase: 2, title: "Essential Indicators", topics: "Moving averages (SMA/EMA), RSI, MACD" },
  { id: "m7", number: 7, phase: 2, title: "Fundamental Analysis Snapshot", topics: "Market cap, P/E, ETF expense ratios" },
  { id: "m8", number: 8, phase: 2, title: "Macroeconomic Drivers", topics: "Interest rates, inflation, economic calendars" },
  { id: "m9", number: 9, phase: 3, title: "Strategic Order Types", topics: "Market, limit, stop-loss, OCO orders" },
  { id: "m10", number: 10, phase: 3, title: "Risk Management Math", topics: "Position sizing, risk-to-reward, capital preservation" },
  { id: "m11", number: 11, phase: 3, title: "Market Interconnectedness", topics: "How forex moves affect global stock indices" },
  { id: "m12", number: 12, phase: 3, title: "Professional Checklists", topics: "Building a daily pre-market trading plan" },
];

/** Written modules. Add a file, import it here and the module opens: the tracker, sitemap and page routes pick it up. */
export const MODULES: ModuleContent[] = [m1, m2, m3];

export const getModule = (id: string) => MODULES.find((m) => m.id === id);
export const isReady = (id: string) => MODULES.some((m) => m.id === id);
export const phaseOf = (n: 1 | 2 | 3) => PHASES[n - 1];
