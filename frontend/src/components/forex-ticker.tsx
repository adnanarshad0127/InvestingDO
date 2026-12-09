"use client";

import { useEffect, useState } from "react";
import { getWsUrl } from "@/lib/api";
import { cn } from "@/lib/utils";

type Price = { symbol: string; price: number; change_pct: number | null };
type Msg = { type: string; market_open: boolean; prices: Price[] };

const digits = (symbol: string) => (symbol.includes("JPY") ? 3 : 5);

/**
 * Live forex strip. Opens a WebSocket to the backend and shows nothing at all
 * until real prices arrive, so an offline backend never leaves a broken bar behind.
 */
export function ForexTicker({ className }: { className?: string }) {
  const [msg, setMsg] = useState<Msg | null>(null);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let delay = 3000;
    let stopped = false;

    const connect = () => {
      if (stopped) return;
      try {
        ws = new WebSocket(getWsUrl());
      } catch {
        return;
      }
      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(String(e.data)) as Msg;
          if (data.type === "prices") {
            delay = 3000;
            setMsg(data);
          }
        } catch {
          /* ignore a malformed frame */
        }
      };
      ws.onclose = () => {
        if (stopped) return;
        timer = setTimeout(connect, delay);
        delay = Math.min(delay * 2, 60000);
      };
      ws.onerror = () => ws?.close();
    };
    connect();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      ws?.close();
    };
  }, []);

  if (!msg || msg.prices.length === 0) return null;

  return (
    <div className={cn("bg-forest text-white", className)} role="region" aria-label="Live forex prices">
      <div className="relative mx-auto flex max-w-[1330px] items-center gap-6 overflow-x-auto px-5 py-3 no-scrollbar">
        <span className="flex shrink-0 items-center gap-2 text-[0.7rem] font-bold uppercase tracking-wider text-white/70">
          <span className={cn("h-2 w-2 rounded-full", msg.market_open ? "animate-pulse bg-emerald" : "bg-white/40")} aria-hidden="true" />
          {msg.market_open ? "Live" : "Market closed"}
        </span>
        <ul className="flex items-center gap-7">
          {msg.prices.map((p) => {
            const up = (p.change_pct ?? 0) >= 0;
            return (
              <li key={p.symbol} className="flex shrink-0 items-baseline gap-2 text-sm">
                <span className="font-semibold">{p.symbol}</span>
                <span className="tabular-nums text-white/85">{p.price.toFixed(digits(p.symbol))}</span>
                {p.change_pct !== null && (
                  <span className={cn("text-xs font-semibold tabular-nums", up ? "text-emerald" : "text-[#ff7b7b]")}>
                    {up ? "+" : ""}
                    {p.change_pct.toFixed(2)}%
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
