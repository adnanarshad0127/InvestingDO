"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/content/academy";
import { saveQuiz } from "./progress";
import { cn } from "@/lib/utils";

export function Quiz({ chapterId, questions }: { chapterId: string; questions: QuizQuestion[] }) {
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

  function next() {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      saveQuiz(chapterId, score, questions.length);
      setFinished(true);
    }
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <div className="rounded-2xl border border-sage-deep bg-white p-8 text-center" role="status">
        <p className="font-display text-5xl font-extrabold text-emerald-dark">
          {score}/{questions.length}
        </p>
        <p className="mt-3 text-muted">
          {score === questions.length ? "Perfect. You are ready for the next chapter." : score >= questions.length - 1 ? "Very good. Re-read the lesson behind the one you missed." : "A good start. Re-read the lessons above and try again."}
        </p>
        <button type="button" onClick={restart} className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald px-6 py-3 text-sm font-bold hover:bg-emerald hover:text-forest">
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-sage-deep bg-white p-6 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">
        Question {index + 1} of {questions.length}
      </p>
      <h3 className="mt-3 font-display text-xl font-bold leading-snug">{q.prompt}</h3>
      <ul className="mt-6 space-y-3">
        {q.options.map((opt, i) => {
          const isRight = picked !== null && i === q.answer;
          const isWrong = picked === i && i !== q.answer;
          return (
            <li key={opt}>
              <button
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-5 py-4 text-left text-sm font-medium transition-colors",
                  picked === null && "border-line hover:border-emerald hover:bg-sage",
                  isRight && "border-emerald bg-emerald/10",
                  isWrong && "border-down bg-down/5",
                  picked !== null && !isRight && !isWrong && "border-line opacity-60",
                )}
              >
                <span className="flex-1">{opt}</span>
                {isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-dark" aria-label="Correct" />}
                {isWrong && <XCircle className="h-5 w-5 shrink-0 text-down" aria-label="Incorrect" />}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== null && (
        <div role="status" className="mt-6 rounded-xl bg-sage p-5 text-sm leading-relaxed">
          <p className="font-bold">{picked === q.answer ? "Correct." : "Not quite."}</p>
          <p className="mt-1 text-muted">{q.explanation}</p>
          <button type="button" onClick={next} className="mt-4 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white hover:bg-emerald hover:text-forest">
            {index + 1 < questions.length ? "Next question" : "See my score"}
          </button>
        </div>
      )}
    </div>
  );
}
