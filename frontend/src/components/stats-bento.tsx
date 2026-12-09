"use client";

import { useEffect, useRef, useState } from "react";
import { splitWords } from "@/components/fx-split";
import { animate, motion, useInView } from "framer-motion";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { BadgeDollarSign, BookOpenCheck, Clock3, Layers, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ButtonLink } from "./button-link";
import { ACADEMY } from "@/content/academy";
import { assetClasses } from "@/data/learn";

type Stat = { icon: LucideIcon; prefix?: string; value: number; suffix?: string; label: string };

// Every figure here is true by construction (it describes this site's own content), not market data.
const stats: Stat[] = [
  { icon: BadgeDollarSign, prefix: "$", value: 0, label: "To access every lesson" },
  { icon: BookOpenCheck, value: ACADEMY.length, label: "Chapters in the learning roadmap" },
  { icon: Layers, value: assetClasses.length, label: "Markets explained, forex to futures" },
  { icon: Clock3, value: 24, suffix: "/5", label: "Forex market hours: 24 hours, 5 days" },
];

function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, { duration: 1.6, ease: "easeOut", onUpdate: (v) => setVal(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return (
    <span ref={ref}>
      {prefix}
      {reduce ? to : val}
      {suffix}
    </span>
  );
}

export function StatsBento() {
  return (
    <section className="bg-[linear-gradient(to_bottom,var(--color-white)_0,var(--color-white)_34%,var(--color-sage)_34%)] py-20">
      <div className="mx-auto grid max-w-[1170px] grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line px-0 shadow-soft lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="col-span-2 flex flex-col justify-center bg-white p-9 sm:p-12"
        >
          <p data-fx="wipe" className="mb-4 flex w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]">
            <TrendingUp className="h-4 w-4 text-emerald" aria-hidden="true" /> At a glance
          </p>
          <h2 data-fx="words" className="text-balance text-4xl font-extrabold leading-[1.1] sm:text-5xl">
            {splitWords("Everything to get started, in one place")}
          </h2>
        </motion.div>

        {stats.slice(0, 2).map((s, i) => (
          <StatCard key={s.label} stat={s} delay={0.1 * (i + 1)} />
        ))}
        {stats.slice(2).map((s, i) => (
          <StatCard key={s.label} stat={s} delay={0.1 * (i + 3)} />
        ))}

        <div className="forest-gradient relative col-span-2 min-h-[240px] overflow-hidden p-9 text-white sm:p-10">
          <svg viewBox="0 0 600 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/5 w-full" aria-hidden="true">
            <defs>
              <linearGradient id="bento-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#26c48c" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#26c48c" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 150 C60 160 90 90 150 95 C210 100 220 150 290 140 C360 130 380 60 440 55 C500 50 520 100 560 80 L600 40 V200 H0 Z" fill="url(#bento-fill)" />
            <path d="M0 150 C60 160 90 90 150 95 C210 100 220 150 290 140 C360 130 380 60 440 55 C500 50 520 100 560 80 L600 40" fill="none" stroke="#26c48c" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="relative">
            <p className="text-lg font-bold leading-snug">Ready when you are.</p>
            <p className="mt-2 max-w-xs text-sm text-white/70">Chapter 1 covers what you are trading and the terms everyone assumes you know.</p>
            <div className="mt-6">
              <ButtonLink href="/learn" variant="white">
                Begin chapter 1
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ stat, delay }: { stat: Stat; delay: number }) {
  const Icon = stat.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay }}
      className="flex flex-col items-center bg-white px-6 py-9 text-center"
    >
      <Icon className="h-9 w-9 text-ink" strokeWidth={1.5} aria-hidden="true" />
      <p className="mt-4 font-display text-3xl font-bold sm:text-4xl">
        <CountUp to={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
      </p>
      <hr className="my-4 w-4/5 border-line" />
      <p className="max-w-[12rem] text-sm leading-snug text-muted">{stat.label}</p>
    </motion.div>
  );
}
