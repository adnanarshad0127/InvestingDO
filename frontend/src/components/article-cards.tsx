import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarClock, GraduationCap } from "lucide-react";
import { Reveal } from "./reveal";
import { Accent, Kinetic } from "./fx-text";
import { SectionHeading } from "./section-heading";

const articles = [
  { title: "Pips, lots and position size", tag: "Basics", href: "/learn/basics#pips-lots", image: "/images/hero-learn.webp", alt: "Illustration of a rising candlestick chart with a highlighted point", mins: "Chapter 1" },
  { title: "Risking a fixed percentage per trade", tag: "Risk", href: "/learn/risk#fixed-percentage", image: "/images/classroom.webp", alt: "A presenter explaining a price chart to colleagues", mins: "Chapter 4" },
  { title: "Spreads, commissions and overnight fees", tag: "Costs", href: "/learn/brokers#costs", image: "/images/about-laptop.webp", alt: "Illustration of a laptop showing a price chart and volume bars", mins: "Chapter 5" },
];

export function ArticleCards() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-[1170px] px-5">
        <Reveal>
          <SectionHeading eyebrow="From the academy" title={<>Start with <Accent>these lessons</Accent></>} lede="Free, plain-English lessons with calculators and a short quiz at the end of each chapter." />
        </Reveal>
        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {articles.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.1}>
              <article data-fx="stagger" data-kinetic-host className="group relative h-full rounded-xl bg-white p-3 shadow-soft transition-shadow duration-300 hover:shadow-lift">
                <Link href={a.href} className="absolute inset-0 z-10 rounded-xl" aria-label={`Read the lesson: ${a.title}`} />
                <div className="relative h-52 overflow-hidden rounded-lg">
                  <Image src={a.image} alt={a.alt} fill sizes="(min-width: 768px) 360px, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="p-4" data-fx="stagger">
                  <h3 className="min-h-[3.4rem] text-lg font-bold leading-snug">
                    <Kinetic block from={700} to={800} className="fx-fill">
                      {a.title}
                    </Kinetic>
                  </h3>
                  <hr className="my-4 border-line" />
                  <p className="flex items-center gap-4 text-xs text-muted">
                    <span className="flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4" aria-hidden="true" /> Academy
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CalendarClock className="h-4 w-4" aria-hidden="true" /> {a.mins}
                    </span>
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="rounded-full border border-line px-4 py-2 text-[0.65rem] font-bold uppercase tracking-wider text-emerald-dark">{a.tag}</span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-line transition-colors group-hover:bg-emerald group-hover:text-forest">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
