/** Building blocks for academy lessons. Add a lesson by adding blocks to a chapter file; no component changes needed. */
export type CalcKind = "pip-value" | "leverage" | "position-size" | "risk-reward";

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "callout"; tone: "tip" | "risk" | "note"; title: string; text: string }
  | { t: "table"; caption?: string; head: string[]; rows: string[][] }
  | { t: "calc"; kind: CalcKind };

export type Lesson = { id: string; title: string; blocks: Block[] };

export type QuizQuestion = {
  prompt: string;
  options: string[];
  /** Index into options. */
  answer: number;
  explanation: string;
};

export type Chapter = {
  id: string;
  title: string;
  summary: string;
  /** One sentence shown on the cards and in search results. */
  description: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
};

/** Rough reading time, from the word count (about 200 words a minute). */
export function readingMinutes(chapter: Chapter): number {
  const words = chapter.lessons
    .flatMap((l) => l.blocks)
    .map((b) => {
      switch (b.t) {
        case "p":
        case "h":
          return b.text;
        case "ul":
        case "ol":
          return b.items.join(" ");
        case "callout":
          return `${b.title} ${b.text}`;
        case "table":
          return [...b.head, ...b.rows.flat()].join(" ");
        default:
          return "";
      }
    })
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
