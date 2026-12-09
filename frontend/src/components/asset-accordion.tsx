"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { assetIcons } from "./asset-icons";
import { Accent } from "./fx-text";
import { SectionHeading } from "./section-heading";
import { Reveal } from "./reveal";
import { assetClasses } from "@/data/learn";
import { RISK_WARNING } from "@/lib/site-config";
import { cn } from "@/lib/utils";


/** Row of tall panels; the active one widens to show its description (hover, focus or tap). */
export function AssetAccordion() {
  const [active, setActive] = useState(1);

  return (
    <section className="relative overflow-hidden bg-[#06110d] py-24 text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_15%_100%,rgb(38_196_140/0.22),transparent_70%),radial-gradient(50%_50%_at_95%_0%,rgb(22_103_75/0.35),transparent_70%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1170px] px-5">
        <Reveal>
          <SectionHeading tone="dark" eyebrow="Markets explained" title={<>What can you <Accent>trade?</Accent></>} lede="Six asset classes, explained without the jargon. Hover or tap a panel to read about it." />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-14 flex flex-col gap-3 lg:h-[440px] lg:flex-row">
            {assetClasses.map((a, i) => {
              const Icon = assetIcons[a.icon];
              const isActive = i === active;
              return (
                <div
                  key={a.id}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    "relative flex overflow-hidden rounded-2xl border transition-[flex,height,border-color,background-color] duration-500",
                    isActive
                      ? "h-[400px] border-emerald/40 bg-gradient-to-br from-emerald/15 via-white/[0.03] to-transparent sm:h-[340px] lg:h-auto lg:flex-[4.4]"
                      : "h-[76px] border-white/10 bg-white/[0.04] hover:border-white/25 lg:h-auto lg:flex-1",
                  )}
                >
                  {isActive ? (
                    <div className="flex w-full flex-col justify-between p-7 sm:p-9 lg:min-w-[440px]">
                      <div>
                        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald/15 text-emerald">
                          <Icon className="h-7 w-7" aria-hidden="true" />
                        </span>
                        <h3 className="mt-6 font-display text-3xl font-bold">{a.title}</h3>
                        <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-white/75">{a.blurb}</p>
                      </div>
                      <Link
                        href="/learn#markets"
                        className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-emerald px-6 py-3 text-[0.8rem] font-bold uppercase tracking-wide text-forest transition-colors hover:bg-white"
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        Learn about {a.title.toLowerCase()}
                      </Link>
                      <Icon className="pointer-events-none absolute -bottom-6 -right-4 hidden h-52 w-52 animate-float text-emerald/10 sm:block" strokeWidth={1} aria-hidden="true" />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      aria-label={`Show ${a.title}`}
                      className="flex w-full items-center gap-4 px-6 text-left lg:flex-col lg:items-center lg:justify-between lg:px-0 lg:py-7"
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 text-emerald">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="text-lg font-semibold lg:rotate-180 lg:text-xl lg:[writing-mode:vertical-rl]">{a.title}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>

        <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-white/60">{RISK_WARNING}</p>
      </div>
    </section>
  );
}
