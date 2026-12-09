"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { POPUP_ADS, adContext, popupCarousel, type BannerCarousel, type PopupKind } from "@/config/banners";
import { AdCarousel } from "./ad-carousel";

/**
 * Pop-up ads. What they are, where they do not appear and the switches are explained in config/banners.ts.
 *  - card: slides in at the bottom left (screens from 640px wide) after a delay or a scroll
 *  - bar:  a bar along the bottom of a phone
 *  - exit: a window in the middle when a mouse leaves the page towards the browser tabs (computers with a mouse only)
 * Each can be closed with its X (the exit window also with Esc or a click outside it) and comes back at most once per
 * `hideForHours` per browser. The time of the last showing is kept in localStorage; if that is blocked, the pop-up simply shows
 * once per page load.
 */

const STORE_KEY = "popup-ads-v1";
const HOUR = 3_600_000;

function readStore(): Partial<Record<PopupKind, number>> {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "{}");
    return v && typeof v === "object" ? (v as Partial<Record<PopupKind, number>>) : {};
  } catch {
    return {};
  }
}

function capped(kind: PopupKind): boolean {
  const last = readStore()[kind];
  return typeof last === "number" && Date.now() - last < POPUP_ADS[kind].hideForHours * HOUR;
}

function markShown(kind: PopupKind) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify({ ...readStore(), [kind]: Date.now() }));
  } catch {
    /* storage blocked: no cap across page loads */
  }
}

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", notify);
      return () => m.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function PopupAds() {
  const pathname = usePathname();
  const ctx = adContext(pathname);
  const broker = ctx.broker;
  const allowed = POPUP_ADS.on && ctx.allowed;
  const phone = useMedia("(max-width: 639px)");
  const mouse = useMedia("(min-width: 1024px) and (pointer: fine)");
  const [open, setOpen] = useState<PopupKind | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const screenKind: PopupKind = phone ? "bar" : "card";
  const shown: PopupKind | null = !allowed ? null : open === "exit" ? "exit" : open === screenKind ? open : null;

  // Card or bar: after a delay, or sooner once the visitor has scrolled a good way down.
  useEffect(() => {
    if (!allowed || open !== null) return;
    const cfg = POPUP_ADS[screenKind];
    if (!cfg.on || capped(screenKind) || !popupCarousel(screenKind, broker)) return;
    const opened = performance.now();
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      markShown(screenKind);
      setOpen(screenKind);
    };
    const timer = window.setTimeout(show, cfg.afterSeconds * 1000);
    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (room > 0 && performance.now() - opened > 3000 && (window.scrollY / room) * 100 >= cfg.scrollPercent) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      done = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [allowed, open, screenKind, broker, pathname]);

  // Exit window: the pointer leaves through the top of the page, after the visitor has been here a while.
  useEffect(() => {
    if (!allowed || !mouse || !POPUP_ADS.exit.on || !popupCarousel("exit", broker)) return;
    const arrived = performance.now();
    const onLeave = (e: MouseEvent) => {
      if (e.relatedTarget !== null || e.clientY > 0) return;
      if (performance.now() - arrived < POPUP_ADS.exit.minSeconds * 1000 || capped("exit")) return;
      markShown("exit");
      setOpen("exit");
    };
    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, [allowed, mouse, broker, pathname]);

  // Esc closes whatever is open. The phone bar tells the chat button to move up.
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const root = document.documentElement;
    if (shown === "bar") root.setAttribute("data-ad-bar", "open");
    return () => {
      document.removeEventListener("keydown", onKey);
      root.removeAttribute("data-ad-bar");
    };
  }, [shown, close]);

  const carousel = shown ? popupCarousel(shown, broker) : null;
  if (!shown || !carousel) return null;
  // A new broker page gets its own slider (the key resets it).
  const key = `${shown}-${broker ?? "all"}`;
  if (shown === "exit") return <ExitWindow key={key} carousel={carousel} onClose={close} />;
  if (shown === "bar") return <BottomBar key={key} carousel={carousel} onClose={close} />;
  return <SlideInCard key={key} carousel={carousel} onClose={close} />;
}

function CloseButton({ onClose, className, buttonRef }: { onClose: () => void; className?: string; buttonRef?: React.Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClose}
      aria-label="Close advertisement"
      className={`grid place-items-center rounded-full bg-sage text-ink transition-colors hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald ${className ?? "h-8 w-8"}`}
    >
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

const LABEL = "text-[0.65rem] font-bold uppercase tracking-widest text-muted";

function SlideInCard({ carousel, onClose }: { carousel: BannerCarousel; onClose: () => void }) {
  return (
    <aside aria-label="Advertisement" className={
        // On screens wide enough for the side ads (see side-ads.tsx) the card lines up with the page's left edge instead of the screen's, so it never covers a side ad.
        "ad-slide-up ad-ring fixed bottom-5 left-5 z-40 w-[324px] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-line bg-white p-2.5 shadow-lift [@media(min-width:1480px)_and_(min-height:760px)]:left-[calc(50%-585px)]"
      }>
      <div className="mb-1.5 flex items-center justify-between pl-1.5">
        <p className={LABEL}>Advertisement</p>
        <CloseButton onClose={onClose} />
      </div>
      <AdCarousel carousel={carousel} />
    </aside>
  );
}

function BottomBar({ carousel, onClose }: { carousel: BannerCarousel; onClose: () => void }) {
  return (
    <aside
      aria-label="Advertisement"
      className="ad-slide-up fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-10px_30px_-12px_rgb(19_39_32/0.35)] backdrop-blur"
    >
      <p className={`${LABEL} text-center leading-5`}>Advertisement</p>
      <CloseButton onClose={onClose} className="absolute -top-3.5 right-3 h-8 w-8 border border-line shadow-soft" />
      <AdCarousel carousel={carousel} dots="none" />
    </aside>
  );
}

function ExitWindow({ carousel, onClose }: { carousel: BannerCarousel; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  // A proper dialog: focus moves in, Tab stays inside, the page behind does not scroll, and focus goes back when it closes.
  useEffect(() => {
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeBtn.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const nodes = box.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto p-4">
      <div className="ad-fade absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div ref={box} role="dialog" aria-modal="true" aria-label="Advertisement" className="ad-pop relative w-full max-w-[380px] rounded-3xl bg-white p-5 shadow-lift">
        <div className="flex items-center justify-between">
          <p className={LABEL}>Advertisement</p>
          <CloseButton onClose={onClose} buttonRef={closeBtn} className="h-9 w-9" />
        </div>
        <p className="mt-2 font-display text-lg font-bold text-ink">Before you go</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">These are our partner brokers. Compare costs, regulation and platforms first, then decide.</p>
        <div className="mt-4">
          <AdCarousel carousel={carousel} />
        </div>
        <Link href="/brokers" onClick={onClose} className="mt-4 block text-center text-sm font-bold text-emerald-dark underline underline-offset-4">
          Compare all brokers
        </Link>
        <p className="mt-3 text-center text-[0.7rem] leading-snug text-muted">Paid advertisement: we may earn a commission if you open an account. Trading carries a high risk of losing money.</p>
      </div>
    </div>
  );
}
