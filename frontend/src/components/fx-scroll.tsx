"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Starts the scroll-in text effects. It renders nothing; mount it once in the layout.
 *
 * How it works (the CSS is in globals.css, "6. Scroll entrances"):
 *   - Elements that carry data-fx="..." (headings, ledes, card lists) are shown as normal, server-rendered text.
 *   - Once the page is live in the browser, this adds the class "fx-js" to <html>. From then on, a data-fx element that
 *     is still below the screen is held in its hidden start state, and gets data-in the moment it scrolls into view,
 *     which starts its animation once.
 *   - Whatever is already on screen when the page first loads is marked data-seen: it stays exactly as drawn, so nothing
 *     blinks or jumps at load.
 *   - If the visitor asks for reduced motion, or the browser has no IntersectionObserver, or this script never runs,
 *     "fx-js" is never added and all the text simply stays visible.
 *   - Only opacity, transform and filter are animated, so no layout shift is possible.
 */
// Load-time variants (data-fx="words-load", "wipe-load") are plain CSS and need no observer.
const PENDING = '[data-fx]:not([data-fx$="-load"]):not([data-in]):not([data-seen])';

export function FxScroll() {
  const pathname = usePathname();
  const firstRun = useRef(true);

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const isFirst = firstRun.current;
    firstRun.current = false;

    // Headings that are plain <h2> elements (market panels, legal pages, broker reviews...) rise out of a mask too.
    // Attribute only: React's own markup is never touched. Slide titles in the academy viewer are left alone.
    const tag = () =>
      document.querySelectorAll<HTMLElement>("main h2:not([data-fx]):not([data-slide-title]), footer h2:not([data-fx])").forEach((el) => el.setAttribute("data-fx", "rise"));

    const nearBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

    tag();

    // Hard load: what is already on screen stays as drawn (no blink). Later page changes: the new page animates in.
    if (isFirst) {
      const limit = window.innerHeight - 30;
      document.querySelectorAll<HTMLElement>(PENDING).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < limit) el.setAttribute("data-seen", "");
      });
    }
    root.classList.add("fx-js");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          // Scrolled past without being seen (a jump to an anchor, the End key): show it without a fuss.
          if (e.isIntersecting) el.setAttribute("data-in", "");
          else if (e.boundingClientRect.top < 0) el.setAttribute("data-seen", "");
          else continue;
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -30px 0px" },
    );

    const watched = new WeakSet<Element>();
    const scan = () => {
      tag();
      document.querySelectorAll<HTMLElement>(PENDING).forEach((el) => {
        if (watched.has(el)) return;
        watched.add(el);
        io.observe(el);
      });
    };
    scan();

    // Content that appears later (a client-side page change, a list that loads in) is picked up too.
    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Safety net: at the very bottom of the page, show anything that could not reach the observer's inner margin.
    const onScroll = () => {
      if (!nearBottom()) return;
      document.querySelectorAll<HTMLElement>(PENDING).forEach((el) => el.setAttribute("data-in", ""));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return null;
}
