import type { QuizQuestion } from "../types";

/**
 * The 12-module "Beginner to Professional" academy. Each module is a short deck of slides plus a 3-question checkpoint.
 * Content lives here as plain data, so a slide can be edited without touching any component.
 *
 * Writing limits (checked by `npm run check:academy`):
 *   title   7 words or fewer      anchor  20 words or fewer      points  3-4 items, 12 words or fewer each
 *   nudge   15 words or fewer     alt     125 characters or fewer
 */
export type Level = "beginner" | "intermediate" | "professional";

/** Every picture in the academy is a vector drawing in components/academy/path/art. These are its keys. */
export type ArtKey =
  | "m1-cover" | "m1-meet" | "m1-spread" | "m1-maker" | "m1-otc"
  | "m2-cover" | "m2-three" | "m2-stock" | "m2-etf" | "m2-pair" | "m2-cfd"
  | "m3-cover" | "m3-line-vs-candle" | "m3-anatomy" | "m3-timeframes" | "m3-volume";

/** Widgets a slide can mount. Anything not built yet falls back to a "coming soon" card. */
export type WidgetKind =
  | "order-book" | "candle-builder" | "market-clock"
  | "pip-value" | "leverage" | "position-size" | "risk-reward"
  | "tv-chart" | "tv-compare" | "tv-overview" | "tv-calendar" | "tv-heatmap" | "tv-stock-heatmap" | "tv-cross-rates";

export type SlideImage = {
  /** "diagram" carries candles, numbers or labels; "illustration" is a mood picture with no text. */
  kind: "diagram" | "illustration";
  art: ArtKey;
  /** What the picture teaches, not what it looks like. */
  alt: string;
};

export type SlideWidget = {
  kind: WidgetKind;
  /** One line telling the reader what to do with it. */
  hint: string;
  /** order-book: how many shares the order starts at. */
  start?: number;
  /** tv-chart: which instrument to open. */
  symbol?: string;
};

export type Slide = {
  id: string;
  title: string;
  /** The one sentence to remember. */
  anchor: string;
  /** A point that starts with "Risk:" is drawn as a warning. */
  points: string[];
  widget: SlideWidget | null;
  /** Sends the reader to try the idea on a live chart or tool. */
  nudge: string;
  nudgeHref?: string;
  /** A fact that depends on the country, the broker or the date. Shown as a "check this yourself" note. */
  verify?: string;
  /** Null only when the slide's widget already draws the idea. */
  image: SlideImage | null;
};

export type ModuleContent = {
  id: string;
  number: number;
  level: Level;
  title: string;
  goal: string;
  /** Rough time for the slides and the checkpoint. */
  minutes: number;
  cover: SlideImage;
  slides: Slide[];
  /** Three questions. Two right unlocks credit for the module. */
  checkpoint: QuizQuestion[];
};

export type RoadmapEntry = {
  id: string;
  number: number;
  phase: 1 | 2 | 3;
  title: string;
  /** What the module covers, for the tracker and for modules that are not written yet. */
  topics: string;
};

export type Phase = {
  n: 1 | 2 | 3;
  name: string;
  level: Level;
  label: string;
  blurb: string;
};
