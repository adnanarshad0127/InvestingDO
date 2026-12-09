import { cn } from "@/lib/utils";

// Deterministic pseudo-random walk so server and client render the same candles.
function buildCandles(count: number) {
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let price = 60;
  return Array.from({ length: count }, (_, i) => {
    const open = price;
    const close = Math.max(12, Math.min(88, open + (rand() - 0.42) * 16));
    const high = Math.max(open, close) + rand() * 7;
    const low = Math.min(open, close) - rand() * 7;
    price = close;
    return { x: i * 22 + 8, open, close, high, low };
  });
}

const candles = buildCandles(48);

/** Faint decorative candlestick chart for dark sections. Purely visual, not real data. */
export function CandleBackdrop({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1056 100"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full opacity-[0.12]", className)}
      aria-hidden="true"
    >
      {candles.map((c) => {
        const up = c.close >= c.open;
        const top = 100 - Math.max(c.open, c.close);
        const h = Math.max(2, Math.abs(c.close - c.open));
        return (
          <g key={c.x} fill={up ? "#26c48c" : "#ffffff"} stroke={up ? "#26c48c" : "#ffffff"}>
            <line x1={c.x + 5} x2={c.x + 5} y1={100 - c.high} y2={100 - c.low} strokeWidth="1.2" />
            <rect x={c.x} y={top} width="10" height={h} rx="1.5" stroke="none" />
          </g>
        );
      })}
    </svg>
  );
}
