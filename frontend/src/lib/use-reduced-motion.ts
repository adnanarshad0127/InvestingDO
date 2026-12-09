"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * True when the visitor has asked their system to reduce animation.
 *
 * Use this instead of framer-motion's own useReducedMotion. That one reads the
 * setting during the first browser render, so a visitor with reduced motion on
 * gets different markup from the server's and React reports a hydration
 * mismatch. This version answers "false" for the server render and the first
 * browser render, then switches to the real value straight after, so both
 * renders agree.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
