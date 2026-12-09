"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import type { Broker } from "@/lib/api";
import { costRows, formatUsd, overviewRows } from "@/lib/broker-format";
import { ButtonLink } from "./button-link";
import { SampleBadge } from "./sample-badge";
import { cn } from "@/lib/utils";

type Mode = "overview" | "costs";
const modes: { id: Mode; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "costs", label: "Costs" },
];

/** Broker selector on the left, spec table on the right (styled after the template's plan selector). */
export function ComparePanel({ brokers }: { brokers: Broker[] }) {
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<Mode>("overview");

  if (brokers.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-sage-deep bg-white/60 p-10 text-center text-muted">
        No brokers are listed yet. Check back soon.
      </p>
    );
  }

  const broker = brokers[Math.min(active, brokers.length - 1)];
  const rows = mode === "overview" ? overviewRows(broker) : costRows(broker);
  const anySample = brokers.some((b) => b.is_sample);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[230px_minmax(0,1fr)]">
      <div className="min-w-0">
        <LayoutGroup>
          <div role="tablist" aria-label="Choose a broker" data-fx="stagger" className="flex gap-3 overflow-x-auto pb-2 no-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
            {brokers.map((b, i) => (
              <button
                key={b.slug}
                role="tab"
                aria-selected={b.slug === broker.slug}
                type="button"
                onClick={() => setActive(i)}
                className={cn(
                  "relative shrink-0 rounded-full px-6 py-3 text-left text-sm font-semibold transition-colors lg:w-fit",
                  b.slug === broker.slug ? "text-forest" : "bg-white text-muted hover:text-ink",
                )}
              >
                {b.slug === broker.slug && (
                  <motion.span layoutId="compare-pill" className="absolute inset-0 rounded-full bg-emerald" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className="relative">{b.name}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <p className="mt-8 hidden border-t border-sage-deep pt-5 text-sm leading-relaxed text-muted lg:block">
          {anySample
            ? "Some figures here are samples. "
            : ""}
          Always confirm the latest terms on the broker&apos;s own website before opening an account.
        </p>
      </div>

      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2" role="radiogroup" aria-label="Table view">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              className={cn("flex items-center gap-2.5 text-sm font-medium", mode === m.id ? "text-ink" : "text-muted")}
            >
              <span className={cn("grid h-5 w-5 place-items-center rounded-full border-2", mode === m.id ? "border-emerald" : "border-sage-deep")}>
                {mode === m.id && <span className="h-2 w-2 rounded-full bg-emerald" />}
              </span>
              {m.label}
            </button>
          ))}
          {anySample && <SampleBadge className="ml-auto" />}
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-sage-deep bg-sage-deep/50 md:grid-cols-[1fr_1.15fr]">
          <div className="forest-gradient relative flex flex-col justify-end p-8 text-white">
            <AnimatePresence mode="wait">
              <motion.div key={broker.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <p className="text-sm font-semibold text-emerald">{broker.name}</p>
                <p className="mt-6 text-sm text-white/60">Minimum deposit</p>
                <p className="font-display text-6xl font-extrabold leading-none">{formatUsd(broker.min_deposit_usd)}</p>
                {broker.tagline && <p className="mt-4 max-w-[16rem] text-sm leading-relaxed text-white/70">{broker.tagline}</p>}
              </motion.div>
            </AnimatePresence>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <ButtonLink href="/brokers/compare" variant="ghost-dark">
                Compare two
              </ButtonLink>
              <Link href={`/brokers/${broker.slug}`} className="text-sm font-semibold text-white/80 underline-offset-4 hover:text-emerald hover:underline">
                Read the review
              </Link>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.dl key={`${broker.slug}-${mode}`} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              {rows.map((row, i) => (
                <div key={row.label} className={cn("grid grid-cols-[1.2fr_1fr] items-center gap-4 px-6 py-[1.05rem] text-sm", i % 2 === 0 ? "bg-sage" : "bg-sage-deep/60")}>
                  <dt className="flex items-center gap-3 text-muted">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" aria-hidden="true" />
                    {row.label}
                  </dt>
                  <dd className="font-medium text-ink" suppressHydrationWarning>{row.value}</dd>
                </div>
              ))}
            </motion.dl>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
