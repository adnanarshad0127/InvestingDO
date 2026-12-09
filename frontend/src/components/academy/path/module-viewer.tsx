"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useDragControls, type Variants } from "framer-motion";
import { AlertTriangle, ArrowRight, ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import type { ModuleContent } from "@/content/academy/modules";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { Art } from "./art";
import { Checkpoint } from "./checkpoint";
import { markStep, usePathProgress } from "./path-progress";
import { WidgetSlot } from "./widgets";

type Next = { href: string; label: string } | null;
type Custom = { d: 1 | -1; reduce: boolean };

const SWIPE_DISTANCE = 70;
const SWIPE_SPEED = 600;

/** Slides glide in from the side they are reached from. With reduced motion they only change. */
const variants: Variants = {
  enter: ({ d, reduce }: Custom) => ({ opacity: 0, x: reduce ? 0 : d * 40 }),
  center: { opacity: 1, x: 0 },
  exit: ({ d, reduce }: Custom) => ({ opacity: 0, x: reduce ? 0 : d * -40 }),
};

const COARSE = "(pointer: coarse)";
const subscribeCoarse = (cb: () => void) => {
  const m = window.matchMedia(COARSE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Swiping is for touch screens. With a mouse, dragging must stay free for selecting text. */
const useCoarsePointer = () =>
  useSyncExternalStore(
    subscribeCoarse,
    () => window.matchMedia(COARSE).matches,
    () => false,
  );

export function ModuleViewer({ mod, next }: { mod: ModuleContent; next: Next }) {
  const slides = mod.slides;
  const total = slides.length + 1; // the slides, then the checkpoint
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [announce, setAnnounce] = useState("");
  const reduce = useReducedMotion();
  const coarse = useCoarsePointer();
  const controls = useDragControls();
  const saved = usePathProgress().modules[mod.id];
  const deckRef = useRef<HTMLElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const go = useCallback(
    (to: number) => {
      const t = Math.max(0, Math.min(total - 1, to));
      if (t === step) return;
      setDir(t > step ? 1 : -1);
      setStep(t);
      setAnnounce(t === total - 1 ? "Checkpoint" : `Slide ${t + 1} of ${slides.length}`);
      markStep(mod.id, t);
      moved.current = true;
    },
    [step, total, slides.length, mod.id],
  );

  // Once a new slide has finished arriving: put focus on its title, and bring the top of the deck back into view.
  // (It has to wait for the arrival. With the old slide still leaving, the new title does not exist yet.)
  const settle = useCallback(() => {
    if (!moved.current) return;
    moved.current = false;
    groupRef.current?.querySelector<HTMLElement>("[data-slide-title]")?.focus({ preventScroll: true });
    const deck = deckRef.current;
    if (deck && deck.getBoundingClientRect().top < 0) deck.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [reduce]);

  // Arrow keys move between slides, except while typing in a field or dragging a slider.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(step + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(step - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, step]);

  const isQuiz = step === slides.length;
  const slide = isQuiz ? null : slides[step];
  const pct = Math.round(((step + 1) / total) * 100);
  const resumeAt = saved && saved.seen > 1 && step === 0 ? Math.min(saved.seen - 1, total - 1) : 0;
  const hasArt = !!slide?.image;

  return (
    <section ref={deckRef} aria-roledescription="carousel" aria-label={`${mod.title}: slides`} className="scroll-mt-24">
      <div className="overflow-hidden rounded-3xl bg-forest text-white shadow-lift">
        <div className="h-1.5 bg-white/10" role="progressbar" aria-label="Module progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div className="h-full bg-emerald transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>

        <div className="px-5 pb-6 pt-5 sm:px-8 sm:pb-8 lg:px-10">
          <div className="mb-5 flex items-center justify-between gap-3 text-sm">
            <p className="font-bold uppercase tracking-wider text-emerald">{isQuiz ? "Checkpoint" : `Slide ${step + 1} of ${slides.length}`}</p>
            <p className="text-white/70">Module {mod.number} · about {mod.minutes} min</p>
          </div>

          {resumeAt > 0 && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald/40 bg-emerald/10 px-4 py-3 text-sm">
              <p>You got as far as {resumeAt + 1 > slides.length ? "the checkpoint" : `slide ${resumeAt + 1}`} last time.</p>
              <button type="button" onClick={() => go(resumeAt)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-emerald px-5 text-sm font-bold text-forest hover:bg-white">
                Continue there <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <AnimatePresence mode="wait" custom={{ d: dir, reduce }} initial={false}>
            <motion.div
              key={step}
              ref={groupRef}
              onAnimationComplete={(def) => {
                if (def === "center") settle();
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={isQuiz ? "Checkpoint" : `${step + 1} of ${slides.length}`}
              custom={{ d: dir, reduce }}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={reduce ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
              drag={coarse ? "x" : false}
              dragListener={false}
              dragControls={controls}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_SPEED) go(step + 1);
                else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_SPEED) go(step - 1);
              }}
            >
              {slide ? (
                <>
                  {/* Swipe starts here, not on the tool underneath, so sliders and charts keep working. */}
                  <div
                    onPointerDown={(e) => {
                      if (coarse) controls.start(e);
                    }}
                    style={coarse ? { touchAction: "pan-y" } : undefined}
                    className={cn("grid gap-6 lg:gap-10", hasArt && "lg:grid-cols-[1.05fr_1fr] lg:items-center")}
                  >
                    <div className={cn(!hasArt && "max-w-3xl")}>
                      <h2 data-slide-title tabIndex={-1} className="font-display text-3xl font-extrabold leading-[1.12] text-white rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-emerald/70 focus-visible:ring-offset-8 focus-visible:ring-offset-forest sm:text-4xl">
                        {slide.title}
                      </h2>
                      <p className="mt-4 rounded-r-xl border-l-4 border-emerald bg-white/[0.06] px-4 py-3 text-lg font-semibold leading-snug text-white">{slide.anchor}</p>
                      <ul className="mt-5 space-y-3">
                        {slide.points.map((p) =>
                          p.startsWith("Risk:") ? (
                            <li key={p} className="flex gap-3 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-[0.98rem] leading-snug">
                              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                              <span>
                                <strong className="text-gold">Risk:</strong>
                                {p.slice(5)}
                              </span>
                            </li>
                          ) : (
                            <li key={p} className="flex gap-3 text-[1.02rem] leading-snug text-white/90">
                              <span className="mt-[0.55rem] h-2 w-2 shrink-0 rounded-full bg-emerald" aria-hidden="true" />
                              <span>{p}</span>
                            </li>
                          ),
                        )}
                      </ul>
                      {slide.verify && (
                        <p className="mt-5 rounded-xl border border-white/15 px-4 py-3 text-sm leading-snug text-white/80">
                          <strong className="text-gold">Check this yourself. </strong>
                          {slide.verify}
                        </p>
                      )}
                      <p className="mt-5 flex items-start gap-3 text-sm leading-snug text-white/90">
                        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden="true" />
                        {slide.nudgeHref ? (
                          <Link href={slide.nudgeHref} className="font-semibold text-emerald underline decoration-emerald/50 underline-offset-4 hover:text-white">
                            {slide.nudge}
                          </Link>
                        ) : (
                          <span>
                            <strong className="text-white">Try this: </strong>
                            {slide.nudge}
                          </span>
                        )}
                      </p>
                    </div>
                    {slide.image && (
                      <div className="order-first overflow-hidden rounded-2xl border border-white/10 lg:order-none">
                        <div className="aspect-video">
                          <Art art={slide.image.art} alt={slide.image.alt} />
                        </div>
                      </div>
                    )}
                  </div>
                  {slide.widget && <WidgetSlot widget={slide.widget} />}
                </>
              ) : (
                <Checkpoint moduleId={mod.id} questions={mod.checkpoint} onReview={() => go(0)} next={next} />
              )}
            </motion.div>
          </AnimatePresence>

          <p className="sr-only" role="status" aria-live="polite">
            {announce}
          </p>

          <div className="mt-8 flex items-center justify-between gap-2 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={() => go(step - 1)}
              disabled={step === 0}
              aria-label="Previous slide"
              className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-white/25 px-3 text-sm font-bold text-white transition-colors hover:border-emerald hover:text-emerald disabled:pointer-events-none disabled:opacity-30 sm:px-5"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <ol className="flex min-w-0 flex-1 items-center justify-center" aria-label="Slides">
              {Array.from({ length: total }, (_, i) => {
                const label = i === slides.length ? "Checkpoint" : `Slide ${i + 1}: ${slides[i].title}`;
                const reached = !!saved && i < saved.seen;
                return (
                  <li key={i}>
                    <button type="button" onClick={() => go(i)} aria-label={label} aria-current={i === step ? "step" : undefined} className="group grid h-11 w-6 place-items-center sm:w-7">
                      <span className={cn("block rounded-full transition-all", i === step ? "h-2.5 w-6 bg-emerald" : reached ? "h-2.5 w-2.5 bg-emerald/60 group-hover:bg-emerald" : "h-2.5 w-2.5 bg-white/25 group-hover:bg-white/60", i === slides.length && i !== step && "ring-1 ring-gold")} />
                    </button>
                  </li>
                );
              })}
            </ol>

            <button
              type="button"
              onClick={() => go(step + 1)}
              disabled={isQuiz}
              aria-label={step === slides.length - 1 ? "Go to the checkpoint" : "Next slide"}
              className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-emerald px-3 text-sm font-bold text-forest transition-colors hover:bg-white disabled:pointer-events-none disabled:opacity-30 sm:px-5"
            >
              <span className="hidden sm:inline">{step === slides.length - 1 ? "Checkpoint" : "Next"}</span>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-muted">Use the left and right arrow keys, or swipe on a touch screen.</p>
    </section>
  );
}
