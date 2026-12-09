"use client";

import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Reading progress lives only in the visitor's own browser (localStorage), so it needs no account.
 * It can be missing or blocked (private windows, cleared data), so every access is wrapped in try/catch.
 */
type Entry = { lessons: string[]; quiz?: { score: number; total: number } };
type Store = Record<string, Entry>;

const KEY = "academy-progress-v1";
const EMPTY: Store = {};
let cache: Store = EMPTY;
let raw: string | null = null;
const listeners = new Set<() => void>();

function read(): Store {
  try {
    const now = window.localStorage.getItem(KEY);
    if (now !== raw) {
      raw = now;
      cache = now ? (JSON.parse(now) as Store) : EMPTY;
    }
  } catch {
    /* storage unavailable: behave as if nothing was saved */
  }
  return cache;
}

function write(next: Store) {
  cache = next;
  try {
    raw = JSON.stringify(next);
    window.localStorage.setItem(KEY, raw);
  } catch {
    /* ignore: progress just will not persist */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Store {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleLesson(chapterId: string, lessonId: string) {
  const s = read();
  const e = s[chapterId] ?? { lessons: [] };
  const lessons = e.lessons.includes(lessonId) ? e.lessons.filter((x) => x !== lessonId) : [...e.lessons, lessonId];
  write({ ...s, [chapterId]: { ...e, lessons } });
}

export function saveQuiz(chapterId: string, score: number, total: number) {
  const s = read();
  const e = s[chapterId] ?? { lessons: [] };
  if (e.quiz && e.quiz.score >= score) return; // keep the best score
  write({ ...s, [chapterId]: { ...e, quiz: { score, total } } });
}

export function MarkReadButton({ chapterId, lessonId }: { chapterId: string; lessonId: string }) {
  const done = !!useProgress()[chapterId]?.lessons.includes(lessonId);
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => toggleLesson(chapterId, lessonId)}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors",
        done ? "border-emerald bg-emerald text-forest" : "border-line text-muted hover:border-emerald hover:text-ink",
      )}
    >
      <Check className="h-4 w-4" aria-hidden="true" />
      {done ? "Marked as read" : "Mark as read"}
    </button>
  );
}

export function ChapterProgress({ chapterId, total, className }: { chapterId: string; total: number; className?: string }) {
  const e = useProgress()[chapterId];
  const done = Math.min(e?.lessons.length ?? 0, total);
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className={className}>
      <div className="flex items-center justify-between text-xs font-semibold text-white/80">
        <span>
          {done} of {total} lessons read
        </span>
        {e?.quiz && (
          <span>
            Quiz best: {e.quiz.score}/{e.quiz.total}
          </span>
        )}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Chapter progress">
        <div className="h-full rounded-full bg-emerald transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Small status pill for the roadmap cards. Shows nothing until the visitor has read something. */
export function ChapterBadge({ chapterId, total }: { chapterId: string; total: number }) {
  const e = useProgress()[chapterId];
  const done = Math.min(e?.lessons.length ?? 0, total);
  if (!done && !e?.quiz) return null;
  const complete = done >= total;
  return (
    <span className={cn("rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider", complete ? "bg-emerald text-forest" : "border border-emerald text-emerald-dark")}>
      {complete ? "Read" : `${done}/${total} read`}
    </span>
  );
}
