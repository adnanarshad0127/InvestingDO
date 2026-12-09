"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  /** Full URL of the TradingView embed script, e.g. .../embed-widget-market-quotes.js */
  scriptSrc: string;
  /** The widget's JSON settings. Use real hex colours (the widget is a cross-origin iframe, CSS variables do not reach it). */
  config: Record<string, unknown>;
  /**
   * Height of the box the widget fills. Give the box a fixed height, either here or with an `h-*` class in
   * `className`: TradingView rewrites its own container to "height: 100%", which collapses to a few hundred pixels
   * when the parent has no fixed height.
   */
  height?: number | string;
  className?: string;
  /** Load the widget straight away. By default it loads shortly before it scrolls into view, which keeps long pages light. */
  eager?: boolean;
  /** Colour of the loading placeholder; use a dark one on dark panels. */
  skeletonClassName?: string;
};

/**
 * The one wrapper for TradingView's free embed widgets. They load in the visitor's
 * browser, so no market data passes through our own servers.
 *
 * The outer box has a fixed height and the widget is stretched over it with absolute positioning, so the
 * widget can never collapse. A pulsing placeholder shows until the widget's frame has loaded.
 */
export function TradingViewWidget({ scriptSrc, config, height, className, eager = false, skeletonClassName }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(eager);
  const [loaded, setLoaded] = useState(false);
  const configJson = JSON.stringify(config);

  // Wait until the box is close to the screen before loading the widget.
  useEffect(() => {
    if (near) return;
    const el = boxRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setNear(true), 0); // very old browser: just load it
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // Inject TradingView's script and watch for its frame.
  useEffect(() => {
    if (!near) return;
    const el = widgetRef.current;
    if (!el) return;
    el.innerHTML = "";
    setLoaded(false);
    const holder = document.createElement("div");
    holder.className = "tradingview-widget-container__widget h-full w-full";
    el.appendChild(holder);
    const script = document.createElement("script");
    script.src = scriptSrc;
    script.async = true;
    script.innerHTML = configJson;
    el.appendChild(script);

    const giveUp = setTimeout(() => setLoaded(true), 8000); // never leave the placeholder up for ever
    const watcher = new MutationObserver(() => {
      const frame = el.querySelector("iframe");
      if (frame) {
        watcher.disconnect();
        frame.addEventListener("load", () => setLoaded(true), { once: true });
      }
    });
    watcher.observe(el, { childList: true, subtree: true });
    return () => {
      clearTimeout(giveUp);
      watcher.disconnect();
      el.innerHTML = "";
    };
  }, [near, scriptSrc, configJson]);

  return (
    <div ref={boxRef} className={cn("relative overflow-hidden", className)} style={height === undefined ? undefined : { height }}>
      {!loaded && <div className={cn("absolute inset-0 animate-pulse rounded-[inherit] bg-black/5", skeletonClassName)} aria-hidden="true" />}
      <div ref={widgetRef} className="tradingview-widget-container absolute inset-0" />
    </div>
  );
}
