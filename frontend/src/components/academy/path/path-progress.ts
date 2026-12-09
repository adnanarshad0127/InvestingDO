"use client";

import { useSyncExternalStore } from "react";
import { PASS_MARK, ROADMAP } from "@/content/academy/modules";

/**
 * Progress through the 12-module academy. Like the chapter progress, it lives only in the visitor's own browser
 * (localStorage): no account, nothing sent to a server. Storage can be missing or blocked, so every access is wrapped in
 * try/catch and the page simply behaves as if nothing was saved.
 */
export type ModuleEntry = {
  /** How many steps the reader has reached: the slides, then the checkpoint. */
  seen: number;
  /** Best checkpoint result. */
  quiz?: { score: number; total: number };
};
export type PathStore = {
  modules: Record<string, ModuleEntry>;
  /** Phases the reader chose to open without finishing the one before. */
  unlocked: number[];
  /** The module worked on most recently, for "Resume where you left off". */
  last?: string;
};

const KEY = "academy-path-v1";
const EMPTY: PathStore = { modules: {}, unlocked: [] };
let cache: PathStore = EMPTY;
let raw: string | null = null;
const listeners = new Set<() => void>();

function parse(text: string | null): PathStore {
  if (!text) return EMPTY;
  try {
    const v = JSON.parse(text) as Partial<PathStore> | null;
    if (!v || typeof v !== "object" || typeof v.modules !== "object" || v.modules === null) return EMPTY;
    return { modules: v.modules as PathStore["modules"], unlocked: Array.isArray(v.unlocked) ? v.unlocked.filter((n) => typeof n === "number") : [], last: typeof v.last === "string" ? v.last : undefined };
  } catch {
    return EMPTY;
  }
}

function read(): PathStore {
  try {
    const now = window.localStorage.getItem(KEY);
    if (now !== raw) {
      raw = now;
      cache = parse(now);
    }
  } catch {
    /* storage unavailable: behave as if nothing was saved */
  }
  return cache;
}

function write(next: PathStore) {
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

export function usePathProgress(): PathStore {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Call when the reader reaches a step (0 = first slide). Only ever moves the high-water mark forward. */
export function markStep(moduleId: string, step: number) {
  const s = read();
  const e = s.modules[moduleId] ?? { seen: 0 };
  const seen = Math.max(e.seen, step + 1);
  if (seen === e.seen && s.last === moduleId) return;
  write({ ...s, last: moduleId, modules: { ...s.modules, [moduleId]: { ...e, seen } } });
}

/** Keeps the best score. */
export function saveCheckpoint(moduleId: string, score: number, total: number) {
  const s = read();
  const e = s.modules[moduleId] ?? { seen: 0 };
  if (e.quiz && e.quiz.score >= score) return;
  write({ ...s, last: moduleId, modules: { ...s.modules, [moduleId]: { ...e, quiz: { score, total } } } });
}

export function unlockPhase(n: number) {
  const s = read();
  if (s.unlocked.includes(n)) return;
  write({ ...s, unlocked: [...s.unlocked, n] });
}

export function resetPath() {
  write(EMPTY);
}

export type ModuleState = "new" | "progress" | "done";

export function moduleState(e: ModuleEntry | undefined): ModuleState {
  if (e?.quiz && e.quiz.score >= PASS_MARK) return "done";
  return e && e.seen > 0 ? "progress" : "new";
}

/** Phase 1 is always open. Later phases open when every module of the phase before is done, or the reader opens them. */
export function phaseOpen(phase: number, s: PathStore): boolean {
  if (phase <= 1 || s.unlocked.includes(phase)) return true;
  return ROADMAP.filter((r) => r.phase === phase - 1).every((r) => moduleState(s.modules[r.id]) === "done");
}
