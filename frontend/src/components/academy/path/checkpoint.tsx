"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/content/academy";
import { PASS_MARK } from "@/content/academy/modules";
import { cn } from "@/lib/utils";
import { saveCheckpoint } from "./path-progress";

type Next = { href: string; label: string } | null;

/** The three-question check at the end of a module, drawn to sit inside the dark slide deck. */
export function Checkpoint({ moduleId, questions, onReview, next }: { moduleId: string; questions: QuizQuestion[]; onReview: () => void; next: Next }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = questions[index];

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
  }

  function advance() {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      saveCheckpoint(moduleId, score, questions.length);
      setFinished(true);
    }
  }

  function again() {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    const passed = score >= PASS_MARK;
    return (
      <div role="status" className="mx-auto max-w-xl text-center">
        <p className={cn("text-xs font-bold uppercase tracking-wider", passed ? "text-emerald" : "text-gold")}>{passed ? "Checkpoint passed" : "Not yet"}</p>
        <p className="mt-2 font-display text-6xl font-extrabold text-white">
          {score}/{questions.length}
        </p>
        <p className="mt-3 text-white/80">
          {passed ? "Module complete. Your progress is saved on this device." : `Two right answers count as a pass. Look back over the slides, then try again.`}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {passed && next ? (
            <Link href={next.href} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald px-6 text-sm font-bold text-forest hover:bg-white">
              {next.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
          {passed && !next ? (
            <Link href="/academy" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald px-6 text-sm font-bold text-forest hover:bg-white">
              Back to the academy path <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
          <button type="button" onClick={onReview} className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-6 text-sm font-bold text-white hover:border-emerald">
            Review the slides
          </button>
          <button type="button" onClick={again} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 px-6 text-sm font-bold text-white hover:border-emerald">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
          </button>
        </div>
        {passed && (
          <p className="mt-6 text-sm text-white/70">
            Want to see it on real charts?{" "}
            <Link href="/currencies" className="font-semibold text-emerald underline underline-offset-4">
              Open the live currency charts
            </Link>
            .
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-bold uppercase tracking-wider text-emerald">
        Checkpoint · question {index + 1} of {questions.length}
      </p>
      <h2 data-slide-title tabIndex={-1} className="mt-3 font-display text-2xl font-extrabold leading-snug text-white rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-emerald/70 focus-visible:ring-offset-8 focus-visible:ring-offset-forest sm:text-3xl">
        {q.prompt}
      </h2>
      <ul className="mt-6 space-y-3">
        {q.options.map((opt, i) => {
          const right = picked !== null && i === q.answer;
          const wrong = picked === i && i !== q.answer;
          return (
            <li key={opt}>
              <button
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium text-white transition-colors",
                  picked === null && "border-white/15 bg-white/5 hover:border-emerald hover:bg-white/10",
                  right && "border-mkt-up bg-mkt-up/10",
                  wrong && "border-mkt-down bg-mkt-down/10",
                  picked !== null && !right && !wrong && "border-white/10 opacity-60",
                )}
              >
                <span className="flex-1">{opt}</span>
                {right && <CheckCircle2 className="h-5 w-5 shrink-0 text-mkt-up" aria-label="Correct" />}
                {wrong && <XCircle className="h-5 w-5 shrink-0 text-mkt-down" aria-label="Incorrect" />}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <div role="status" className="mt-6 rounded-xl bg-white/10 p-5 text-sm leading-relaxed text-white">
          <p className="font-bold">{picked === q.answer ? "Correct." : "Not quite."}</p>
          <p className="mt-1 text-white/80">{q.explanation}</p>
          <button type="button" onClick={advance} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-emerald px-6 text-sm font-bold text-forest hover:bg-white">
            {index + 1 < questions.length ? "Next question" : "See my result"}
          </button>
        </div>
      )}
    </div>
  );
}
