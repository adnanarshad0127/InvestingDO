"use client";

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { BadgePercent, BookOpenText, ChevronLeft, ChevronRight, Gift, Handshake, Scale, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Reveal } from "./reveal";
import { Accent } from "./fx-text";
import { SectionHeading } from "./section-heading";
import { cn } from "@/lib/utils";

const reasons: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: BookOpenText, title: "Plain-English lessons", text: "Every term is explained the first time it appears, with no jargon walls." },
  { icon: Scale, title: "Costs side by side", text: "Spreads, commissions and overnight fees compared in one table." },
  { icon: BadgePercent, title: "Bonus terms up front", text: "The conditions sit next to the headline offer, not behind a link." },
  { icon: Handshake, title: "Open about how we earn", text: "Some links are affiliate links, and we say so on every page that has them." },
  { icon: Gift, title: "Free to use", text: "Reading a lesson or a comparison needs no account and no payment." },
  { icon: ShieldCheck, title: "Risk comes first", text: "Trading CFDs can lose money quickly, so risk management is taught early." },
];

export function ReasonsCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" });
  const [state, setState] = useState({ selected: 0, count: reasons.length });

  useEffect(() => {
    if (!emblaApi) return;
    const update = () => setState({ selected: emblaApi.selectedScrollSnap(), count: emblaApi.scrollSnapList().length });
    emblaApi.on("select", update).on("reInit", update);
    const raf = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(raf);
      emblaApi.off("select", update).off("reInit", update);
    };
  }, [emblaApi]);

  return (
    <section className="forest-gradient relative overflow-hidden py-24 text-white">
      <div className="mx-auto max-w-[1170px] px-5">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading align="left" tone="dark" eyebrow="Key highlights" title={<>Reasons for <Accent>choosing us</Accent></>} />
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => emblaApi?.scrollPrev()} aria-label="Previous reason" className="grid h-10 w-10 place-items-center rounded-full border border-white/25 hover:border-emerald hover:text-emerald">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex gap-2" aria-hidden="true">
                {Array.from({ length: state.count }).map((_, i) => (
                  <span key={i} className={cn("h-1.5 rounded-full transition-all", i === state.selected ? "w-5 bg-emerald" : "w-1.5 bg-white/30")} />
                ))}
              </div>
              <button type="button" onClick={() => emblaApi?.scrollNext()} aria-label="Next reason" className="grid h-10 w-10 place-items-center rounded-full border border-white/25 hover:border-emerald hover:text-emerald">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 overflow-hidden" ref={emblaRef}>
          <div className="-ml-5 flex">
            {reasons.map((r) => {
              const Icon = r.icon;
              return (
                <div key={r.title} className="min-w-0 shrink-0 basis-full pl-5 sm:basis-1/2 lg:basis-1/3">
                  <div className="group h-full rounded-xl bg-white p-8 text-center text-ink">
                    <div className="mx-auto grid h-[68px] w-[68px] rotate-[8deg] place-items-center rounded-2xl border border-emerald bg-sage transition-transform duration-500 group-hover:rotate-[-4deg]">
                      <Icon className="h-8 w-8 -rotate-[8deg] text-forest transition-transform duration-500 group-hover:rotate-[4deg]" strokeWidth={1.6} aria-hidden="true" />
                    </div>
                    <h3 className="mx-auto mt-7 w-fit rounded-full bg-gradient-to-b from-sage to-white px-8 py-3 font-display text-lg font-bold">{r.title}</h3>
                    <p className="mx-auto mt-5 max-w-[17rem] text-sm leading-relaxed text-muted">{r.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
