import { cn } from "@/lib/utils";

/**
 * A tiny trend line with a soft fill: green when the last value is at or above the first, red when below.
 * Plain SVG, drawn on the server, so it adds no JavaScript and cannot cause a hydration mismatch.
 * Decorative (aria-hidden): the same move is always written next to it as a % figure.
 */
export function Sparkline({ values, className }: { values?: number[] | null; className?: string }) {
  const v = (values ?? []).filter((n) => Number.isFinite(n));
  if (v.length < 2) return null;
  const min = Math.min(...v);
  const max = Math.max(...v);
  const span = max - min || 1;
  const pts = v.map((n, i) => `${((i / (v.length - 1)) * 100).toFixed(2)},${(26.5 - ((n - min) / span) * 25).toFixed(2)}`);
  const up = v[v.length - 1] >= v[0];
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className={cn("h-7 w-24 overflow-visible", className)} aria-hidden="true" focusable="false">
      <polygon points={`0,28 ${pts.join(" ")} 100,28`} className={cn("opacity-[0.14]", up ? "fill-mkt-up" : "fill-mkt-down")} />
      <polyline
        points={pts.join(" ")}
        fill="none"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className={up ? "stroke-mkt-up" : "stroke-mkt-down"}
      />
    </svg>
  );
}
