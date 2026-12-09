"use client";

import { useSyncExternalStore } from "react";
import { formatUtc, timeAgo } from "@/lib/time";

// One shared once-a-minute ticker for every <TimeAgo> on the page, instead of one timer each.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => listeners.forEach((l) => l()), 60_000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

// The snapshot is the current minute, so it is stable between ticks (required by useSyncExternalStore).
const getNowMinute = (): number | null => Math.floor(Date.now() / 60_000);
// null on the server AND during hydration: both render the same deterministic UTC string, and React
// then swaps in the relative text on the client. Rendering "17m ago" on the server would be wrong the
// moment the HTML is cached (ISR) and is a guaranteed hydration mismatch.
const getServerNowMinute = (): number | null => null;

export function TimeAgo({ unixSeconds, className }: { unixSeconds: number; className?: string }) {
  const nowMinute = useSyncExternalStore(subscribe, getNowMinute, getServerNowMinute);
  if (!Number.isFinite(unixSeconds) || unixSeconds <= 0) return null;

  return (
    <time
      dateTime={new Date(unixSeconds * 1000).toISOString()}
      title={formatUtc(unixSeconds)}
      className={className}
    >
      {nowMinute === null ? formatUtc(unixSeconds) : timeAgo(unixSeconds, nowMinute * 60_000)}
    </time>
  );
}
