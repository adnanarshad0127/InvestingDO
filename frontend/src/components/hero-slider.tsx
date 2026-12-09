"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, TrendingUp } from "lucide-react";
import { ButtonLink } from "./button-link";
import { Accent } from "./fx-text";
import { CandleBackdrop } from "./candle-backdrop";

type Slide = {
  id: string;
  eyebrow: string;
  lines: string[];
  caption: string;
  cta: { label: string; href: string };
  image: string;
  alt: string;
  /** Which part of the picture stays in view when the panel crops it (CSS object-position). */
  focus?: string;
  /** A light green wash over the picture, for a bright photo that would otherwise glare against the dark page. */
  tint?: boolean;
  /** Colour range of the first line: emerald-to-cyan by default, gold-to-brass for the bonuses slide. */
  tone?: "gold";
};

/*
  The five slides, in the order they play. Each picture is a portrait crop of one of the files in your Pictures folder
  (see public/images/hero/). To swap a picture, replace its file or change `image` below.
*/
const slides: Slide[] = [
  {
    id: "learn",
    eyebrow: "Free trading education",
    lines: ["Learn to trade", "with confidence,", "one lesson", "at a time."],
    caption: "A step-by-step roadmap covering forex, CFDs and risk management, written in plain English.",
    cta: { label: "Start learning", href: "/learn" },
    image: "/images/hero/learn-pic4.webp", // Pic4.jpg
    alt: "A person studying market charts on two laptops at a round table",
  },
  {
    id: "compare",
    eyebrow: "Broker comparison",
    lines: ["Find the broker", "that fits how", "you actually", "trade."],
    caption: "Costs, regulation, platforms and deposit options, side by side.",
    cta: { label: "Compare brokers", href: "/brokers" },
    image: "/images/hero/compare-pic3.webp", // Pic3.jpg
    alt: "Several screens, a tablet and a phone showing candlestick charts side by side",
  },
  {
    id: "bonus",
    eyebrow: "Bonuses & promotions",
    lines: ["Sign-up bonuses,", "with the small", "print up front."],
    caption: "Every offer is listed next to its conditions, so you know what you are agreeing to.",
    cta: { label: "See bonuses", href: "/bonuses" },
    image: "/images/hero/bonus-pic5.webp", // Pic5.jpg
    alt: "A glass jar of coins with a young plant growing out of it",
    tint: true,
    tone: "gold",
  },
  {
    id: "markets",
    eyebrow: "Live markets",
    lines: ["Follow the markets", "live, on one", "screen."],
    caption: "Currencies, stocks and crypto, with prices from TradingView. Some prices may be delayed.",
    cta: { label: "See live markets", href: "/currencies" },
    image: "/images/hero/markets-pic1.webp", // Pic_1.jpg
    alt: "A phone showing a Bitcoin price chart on a dark background",
  },
  {
    id: "crypto",
    eyebrow: "Crypto",
    lines: ["Crypto trades", "around the", "clock."],
    caption: "A one-month heat map and the top coins by market cap, with the risks to know before you trade.",
    cta: { label: "Open crypto", href: "/crypto" },
    image: "/images/hero/crypto-pic2.webp", // Pic2.jpg
    alt: "A trader in a suit at a green-lit desk, looking at a rising chart with an Ethereum logo",
  },
];

/** Time each slide stays up before the next one fades in (2.5 seconds). */
const AUTOPLAY_MS = 2500;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false); // the mouse is over the slider or a control has focus
  const [stopped, setStopped] = useState(false); // the visitor pressed the Pause button
  const reduce = useReducedMotion();
  const slide = slides[index];
  const total = slides.length;

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total);

  // Moves on every AUTOPLAY_MS. It keeps going when the system asks for reduced motion (the slides then only fade, nothing
  // slides or zooms); the Pause button below is the visitor's way to stop it.
  useEffect(() => {
    if (paused || stopped) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % total), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, stopped, index, total]);

  const playPause = (
    <button
      type="button"
      onClick={() => setStopped((v) => !v)}
      aria-pressed={stopped}
      aria-label={stopped ? "Play the slideshow" : "Pause the slideshow"}
      className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white hover:border-emerald hover:text-emerald lg:h-10 lg:w-10 lg:border-ink/25 lg:text-ink lg:hover:border-emerald lg:hover:text-emerald"
    >
      {stopped ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
    </button>
  );

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative overflow-hidden bg-forest"
      // Keyboard focus pauses the slideshow (a mouse click on a button does not, or "Play" would never start it).
      onFocusCapture={(e) => {
        if ((e.target as HTMLElement).matches(":focus-visible")) setPaused(true);
      }}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="grid min-h-[620px] lg:min-h-[700px] lg:grid-cols-[52fr_28fr_20fr]">
        {/* Left: copy */}
        {/* The slideshow waits while the mouse is over the text, so the headline and button do not change under the pointer. */}
        <div
          className="forest-gradient dot-grid relative z-10 flex items-center overflow-hidden"
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          <CandleBackdrop />
          <div className="relative w-full px-5 py-20 lg:pl-[max(1.25rem,calc((100vw-1170px)/2))] lg:pr-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                transition={{ duration: 0.3 }}
                aria-live={stopped || paused ? "polite" : "off"}
              >
                <p className="mb-5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                  {slide.eyebrow}
                </p>
                <h1 className="min-h-[4.7em] text-[2.6rem] font-extrabold leading-[1.08] text-white sm:text-6xl lg:min-h-0 lg:text-[4rem]">
                  {slide.lines.map((line, i) => (
                    <span key={line} className="block overflow-hidden pb-1">
                      <motion.span
                        className="block"
                        initial={reduce ? false : { y: "105%" }}
                        animate={{ y: 0 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.6, delay: 0.05 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {i === 0 ? <Accent fast tone={slide.tone}>{line}</Accent> : line}
                      </motion.span>
                    </span>
                  ))}
                </h1>
                <motion.div
                  className="mt-10"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.5, delay: 0.35 }}
                >
                  <ButtonLink href={slide.cta.href} variant="solid">
                    {slide.cta.label}
                  </ButtonLink>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* Mobile controls */}
            <div className="mt-12 flex items-center gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous slide"
                className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white hover:border-emerald hover:text-emerald"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next slide"
                className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white hover:border-emerald hover:text-emerald"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              {playPause}
              <span className="ml-2 text-sm font-semibold text-white/70">
                {pad(index + 1)} / {pad(total)}
              </span>
            </div>
          </div>
        </div>

        {/* Middle: the picture. On a phone it is a band under the text; on a wide screen it is the tall panel between the text and the rail. */}
        <div className="relative h-[330px] sm:h-[440px] lg:h-auto">
          <div className="absolute inset-0 overflow-hidden">
            {/* All five pictures stay in the page and cross-fade, so the next one is already loaded when its turn comes. */}
            {slides.map((sl, i) => {
              const active = i === index;
              return (
                <motion.div
                  key={sl.id}
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: active ? 1 : 0, scale: active || reduce ? 1 : 1.1 }}
                  transition={{ duration: reduce ? 0.5 : 1, ease: "easeOut" }}
                  aria-hidden={!active}
                >
                  <Image
                    src={sl.image}
                    alt={active ? sl.alt : ""}
                    fill
                    priority={i === 0}
                    loading={i === 0 ? undefined : "eager"}
                    // Slides 2 to 5 stay in the page so the cross-fade is smooth, but they must not compete with the first picture (the LCP image).
                    fetchPriority={i === 0 ? "high" : "low"}
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: sl.focus ?? "50% 50%" }}
                  />
                  {sl.tint && <div className="absolute inset-0 bg-forest/30" aria-hidden="true" />}
                </motion.div>
              );
            })}
            <div className="absolute inset-0 bg-gradient-to-b from-forest/40 via-transparent to-transparent lg:hidden" aria-hidden="true" />
          </div>
        </div>

        {/* Right: sage rail with prev / next and counter */}
        <div className="relative hidden bg-sage lg:block">
          <div className="absolute inset-y-0 right-16 flex flex-col items-center justify-center gap-24">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="group flex flex-col items-center gap-3 text-ink hover:text-emerald"
            >
              <span className="text-[0.7rem] font-bold uppercase tracking-widest [writing-mode:vertical-rl] rotate-180">Prev</span>
              <ArrowUp className="h-6 w-6 transition-transform group-hover:-translate-y-1" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="group flex flex-col items-center gap-3 text-ink hover:text-emerald"
            >
              <ArrowDown className="h-6 w-6 transition-transform group-hover:translate-y-1" />
              <span className="text-[0.7rem] font-bold uppercase tracking-widest [writing-mode:vertical-rl]">Next</span>
            </button>
          </div>
          <div className="absolute bottom-16 right-[3.2rem]">{playPause}</div>
          <p className="absolute bottom-6 right-12 text-xl font-bold text-ink">
            {pad(index + 1)}
            <span className="ml-1 text-sm font-medium text-muted"> - {pad(total)}</span>
          </p>
        </div>
      </div>

      {/* Caption card straddling the seam */}
      <div className="relative z-20 -mt-14 px-5 pb-10 lg:pointer-events-none lg:absolute lg:inset-x-auto lg:bottom-14 lg:left-[calc(52%-130px)] lg:mt-0 lg:w-[min(30vw,470px)] lg:p-0">
        <AnimatePresence mode="wait">
          <motion.p
            key={slide.id}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="min-h-[7.5rem] rounded-xl bg-white p-6 text-sm leading-relaxed text-muted shadow-lift lg:min-h-0"
          >
            {slide.caption}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Rotating badge */}
      <div className="pointer-events-none absolute right-5 top-6 z-20 h-24 w-24 sm:h-28 sm:w-28 lg:left-[calc(80%-60px)] lg:right-auto lg:top-[14%] lg:h-[120px] lg:w-[120px]">
        <svg viewBox="0 0 120 120" className="h-full w-full animate-spin-slow" aria-hidden="true">
          <defs>
            <path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
          </defs>
          <circle cx="60" cy="60" r="60" fill="#26c48c" />
          <text fill="#ffffff" fontSize="11" fontWeight="800">
            <textPath href="#badge-circle" textLength="270" lengthAdjust="spacing">
              DISCOVER · TRADE · PROSPER ·
            </textPath>
          </text>
        </svg>
        <ArrowUpRight className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 text-white" aria-hidden="true" />
      </div>
    </section>
  );
}
