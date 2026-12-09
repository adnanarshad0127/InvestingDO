"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/*
  An order book you can push on. The prices are made up for teaching (a pretend share called DEMO), so nothing here is a
  live market. Press Market buy or Market sell, pick a size, and see which waiting orders your order takes and how far
  the average price slips from the best quote.
*/
type Level = { p: number; q: number };

/** Waiting sell orders, cheapest first. */
const ASKS: Level[] = [
  { p: 50.22, q: 300 },
  { p: 50.23, q: 500 },
  { p: 50.25, q: 800 },
  { p: 50.28, q: 1200 },
  { p: 50.35, q: 2000 },
];
/** Waiting buy orders, highest first. */
const BIDS: Level[] = [
  { p: 50.2, q: 400 },
  { p: 50.19, q: 600 },
  { p: 50.17, q: 900 },
  { p: 50.14, q: 1300 },
  { p: 50.08, q: 2000 },
];
const DEEPEST = 2000;
const nf = new Intl.NumberFormat("en-US");

function walk(levels: Level[], qty: number) {
  let left = qty;
  const taken = levels.map((l) => {
    const t = Math.min(l.q, left);
    left -= t;
    return t;
  });
  const filled = qty - left;
  const cost = levels.reduce((sum, l, i) => sum + l.p * taken[i], 0);
  return { taken, cost, avg: filled ? cost / filled : levels[0].p };
}

function Row({ level, taken, tone }: { level: Level; taken: number; tone: "ask" | "bid" }) {
  const ask = tone === "ask";
  return (
    <tr className={cn("border-t border-white/5", taken > 0 && "bg-gold/15")}>
      <td className={cn("px-3 py-1.5 font-semibold", ask ? "text-mkt-down" : "text-mkt-up")}>${level.p.toFixed(2)}</td>
      <td className="relative px-3 py-1.5 text-right">
        <span aria-hidden="true" className={cn("absolute inset-y-1 right-0 rounded-l", ask ? "bg-mkt-down/20" : "bg-mkt-up/20")} style={{ width: `${(level.q / DEEPEST) * 100}%` }} />
        <span className="relative text-mkt-text">{nf.format(level.q)}</span>
      </td>
      <td className="px-3 py-1.5 text-right font-bold text-gold">{taken > 0 ? `-${nf.format(taken)}` : ""}</td>
    </tr>
  );
}

export function OrderBook({ start = 100 }: { start?: number }) {
  const id = useId();
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [qty, setQty] = useState(start);

  const levels = side === "buy" ? ASKS : BIDS;
  const { taken, cost, avg } = walk(levels, qty);
  const best = levels[0].p;
  const slipTotal = Math.abs(cost - best * qty); // what the order cost beyond filling everything at the best price
  const slip = slipTotal / qty;
  const fills = levels.map((l, i) => (taken[i] ? `${nf.format(taken[i])} at $${l.p.toFixed(2)}` : null)).filter(Boolean);
  const askTaken = side === "buy" ? taken : ASKS.map(() => 0);
  const bidTaken = side === "sell" ? taken : BIDS.map(() => 0);

  return (
    <div className="rounded-2xl border border-white/10 bg-mkt-panel p-4 text-mkt-text sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-base font-bold">Order book for DEMO</h3>
        <p className="text-xs text-mkt-muted">Made-up prices, for learning only</p>
      </div>

      <div className="mt-4 grid gap-5 sm:grid-cols-[1.15fr_1fr]">
        <div className="overflow-hidden rounded-xl border border-white/10">
          <table className="w-full text-sm tabular-nums">
            <caption className="sr-only">Sell orders (asks) above, buy orders (bids) below. The columns show the price, the shares waiting and the shares your order would take.</caption>
            <thead>
              <tr className="bg-mkt-head text-[0.68rem] font-bold uppercase tracking-wider text-mkt-muted">
                <th scope="col" className="px-3 py-2 text-left">Price</th>
                <th scope="col" className="px-3 py-2 text-right">Shares waiting</th>
                <th scope="col" className="px-3 py-2 text-right">Yours takes</th>
              </tr>
            </thead>
            <tbody>
              {ASKS.map((l, i) => <Row key={l.p} level={l} taken={askTaken[i]} tone="ask" />).reverse()}
              <tr className="border-t border-white/5 bg-mkt-head">
                <td colSpan={3} className="px-3 py-2 text-center text-xs font-semibold text-mkt-muted">
                  Spread $0.02: best ask minus best bid
                </td>
              </tr>
              {BIDS.map((l, i) => <Row key={l.p} level={l} taken={bidTaken[i]} tone="bid" />)}
            </tbody>
          </table>
        </div>

        <div className="space-y-4">
          <div role="group" aria-label="Order side" className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={side === "buy"}
              onClick={() => setSide("buy")}
              className={cn("min-h-11 rounded-full border px-4 text-sm font-bold transition-colors", side === "buy" ? "border-mkt-up bg-mkt-up text-ink" : "border-white/20 text-mkt-text hover:border-mkt-up")}
            >
              Market buy
            </button>
            <button
              type="button"
              aria-pressed={side === "sell"}
              onClick={() => setSide("sell")}
              className={cn("min-h-11 rounded-full border px-4 text-sm font-bold transition-colors", side === "sell" ? "border-mkt-down bg-mkt-down text-ink" : "border-white/20 text-mkt-text hover:border-mkt-down")}
            >
              Market sell
            </button>
          </div>
          <p className="text-xs leading-relaxed text-mkt-muted">A market order takes the best prices waiting right now, starting with the {side === "buy" ? "lowest ask" : "highest bid"}.</p>

          <div>
            <label htmlFor={`${id}-qty`} className="flex items-baseline justify-between text-sm font-semibold">
              <span>Order size</span>
              <span className="tabular-nums text-gold">{nf.format(qty)} shares</span>
            </label>
            <input id={`${id}-qty`} type="range" min={100} max={3000} step={100} value={qty} onChange={(e) => setQty(Number(e.target.value))} aria-valuetext={`${nf.format(qty)} shares`} className="mt-2 h-11 w-full cursor-pointer accent-emerald" />
            <div className="mt-1 flex flex-wrap gap-2">
              {[100, 500, 1500, 3000].map((n) => (
                <button key={n} type="button" onClick={() => setQty(n)} aria-pressed={qty === n} className={cn("min-h-11 rounded-full border px-4 text-xs font-bold tabular-nums transition-colors", qty === n ? "border-gold text-gold" : "border-white/20 text-mkt-muted hover:border-gold hover:text-mkt-text")}>
                  {nf.format(n)}
                </button>
              ))}
            </div>
          </div>

          <dl className="space-y-1.5 rounded-xl bg-mkt-head p-4 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-mkt-muted">Best price quoted</dt><dd className="font-bold tabular-nums">${best.toFixed(2)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-mkt-muted">Average price you get</dt><dd className="font-bold tabular-nums">${avg.toFixed(4)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-mkt-muted">Slippage</dt><dd className={cn("font-bold tabular-nums", slipTotal > 0.005 ? "text-gold" : "text-mkt-up")}>{slipTotal > 0.005 ? `$${slip.toFixed(4)} a share, $${slipTotal.toFixed(2)} in all` : "none"}</dd></div>
            <p className="pt-1 text-xs leading-relaxed text-mkt-muted">Filled: {fills.join(", ")}.</p>
          </dl>
        </div>
      </div>
    </div>
  );
}
