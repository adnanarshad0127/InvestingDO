"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-reads the server data for the current page on a timer while the tab is visible, without a reload: the page keeps
 * its scroll position and every widget keeps its state, and only the numbers that changed are replaced (so <FlashValue> can
 * flash them). Renders nothing. Switch it off with active={false} (for example while the market is closed).
 * Set the interval with `seconds` (the news page uses 300) or `everyMs` (default 60 000).
 * The tick is skipped while the tab is hidden and caught up the moment it becomes visible again.
 * Cost: one server render of the page per visitor per interval; the backend answers from its stored snapshot.
 */
export function AutoRefresh({ seconds, everyMs = 60_000, active = true }: { seconds?: number; everyMs?: number; active?: boolean }) {
  const router = useRouter();
  const interval = seconds ? seconds * 1000 : everyMs;
  useEffect(() => {
    if (!active) return;
    let last = Date.now();
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      last = Date.now();
      router.refresh();
    };
    const timer = window.setInterval(refresh, interval);
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - last >= interval) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, interval, router]);
  return null;
}
