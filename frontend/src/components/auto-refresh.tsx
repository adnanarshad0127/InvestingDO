"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-reads the server data for the current page every `everyMs` while the tab is visible, without a reload: the page keeps
 * its scroll position and every widget keeps its state, and only the numbers that changed are replaced (so <FlashValue> can
 * flash them). Renders nothing. Switch it off with active={false} (for example while the market is closed).
 * Cost: one server render of the page per visitor per interval; the backend answers from its stored snapshot.
 */
export function AutoRefresh({ everyMs = 60_000, active = true }: { everyMs?: number; active?: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everyMs);
    return () => window.clearInterval(id);
  }, [active, everyMs, router]);
  return null;
}
