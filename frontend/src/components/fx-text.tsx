import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Gradient words in a heading: emerald-to-cyan (gold-to-brass with tone="gold", dark backgrounds only) with a soft
 * highlight that sweeps across (the .fx-accent rules in globals.css). Use it on a word or a short phrase:
 *   <>Compare brokers <Accent>side by side</Accent></>
 * On a light section the colours switch themselves (SectionHeading sets that); on a dark one the defaults are used.
 */
export function Accent({
  children,
  fast = false,
  tone,
  className,
}: {
  children: ReactNode;
  /** A 3.2 s cycle that starts at once, for words that stay on screen only a few seconds (the homepage slider). */
  fast?: boolean;
  tone?: "gold";
  className?: string;
}) {
  return <span className={cn("fx-accent", fast && "fx-accent-fast", tone === "gold" && "fx-tone-gold", className)}>{children}</span>;
}

/**
 * A short label that gets heavier on hover or keyboard focus without moving anything. The text is drawn twice in one
 * grid cell: the visible copy changes weight, the hidden copy (aria-hidden) stays at the heaviest weight and holds the
 * box open, so the button or card never changes size. Weights must stay inside the font's range (Inter 100-900,
 * Manrope 200-800). Pass block for a label that may wrap (a card title).
 */
export function Kinetic({
  children,
  from = 700,
  to = 850,
  block = false,
  className,
}: {
  children: ReactNode;
  from?: number;
  to?: number;
  block?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("fx-kinetic", block && "fx-kinetic-block", className)} style={{ "--fx-weight-from": from, "--fx-weight-to": to } as CSSProperties}>
      <span className="fx-kinetic-live">{children}</span>
      <span className="fx-kinetic-ghost" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
