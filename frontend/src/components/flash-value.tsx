"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A live number that glows green when it rises and red when it falls, fading out over 400 ms (the .fx-flash rules in
 * globals.css). `value` is what is compared; `text` is what is shown (already formatted by the caller).
 *
 * - Nothing happens on the first render, so server rendering and hydration are untouched.
 * - A change while a flash is still playing is ignored, so a number that updates every second pulses instead of strobing.
 * - The glow is a copy of the text laid over the number inside its own box, so the cell never changes size.
 */
export function FlashValue({ value, text, className }: { value: number | null | undefined; text: string; className?: string }) {
  const [seen, setSeen] = useState(value);
  const [flash, setFlash] = useState<{ n: number; dir: "up" | "down" } | null>(null);
  const [count, setCount] = useState(0);

  // Compare during render (React's pattern for "state that follows a prop"), so the overlay appears in the same paint as the new number.
  if (value !== seen) {
    setSeen(value);
    if (typeof value === "number" && typeof seen === "number" && !flash) {
      setFlash({ n: count + 1, dir: value > seen ? "up" : "down" });
      setCount(count + 1);
    }
  }

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 450);
    return () => window.clearTimeout(t);
  }, [flash]);

  return (
    <span className={cn("relative inline-block", className)}>
      {text}
      {flash && (
        <span key={flash.n} className="fx-flash" data-dir={flash.dir} aria-hidden="true">
          {text}
        </span>
      )}
    </span>
  );
}
