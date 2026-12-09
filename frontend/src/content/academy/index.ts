import { basics } from "./basics";
import { brokersChapter } from "./brokers";
import { charts } from "./charts";
import { markets } from "./markets";
import { risk } from "./risk";
import type { Chapter } from "./types";

export type { Block, CalcKind, Chapter, Lesson, QuizQuestion } from "./types";
export { readingMinutes } from "./types";

/** The academy, in reading order. Add a chapter file and list it here to publish it. */
export const ACADEMY: Chapter[] = [basics, markets, charts, risk, brokersChapter];

export const getChapter = (id: string) => ACADEMY.find((c) => c.id === id);
