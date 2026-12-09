import Image from "next/image";
import { CheckCircle2, Play } from "lucide-react";
import { Reveal } from "./reveal";
import { Accent } from "./fx-text";
import { SectionHeading } from "./section-heading";
import { ButtonLink } from "./button-link";

const checklist = [
  "Regulation and client-money protection",
  "Spreads, commissions and overnight fees",
  "Platforms and order execution",
  "Deposits, withdrawals and support",
];

const looksAt = ["Regulation and safety of funds", "Total trading costs, not just headline spreads", "Platforms, support and withdrawals"];

export function AboutSplit() {
  return (
    <section className="bg-sage py-24">
      <div className="mx-auto grid max-w-[1170px] items-center gap-16 px-5 lg:grid-cols-2">
        <Reveal>
          <div className="relative pb-14 sm:pr-10">
            <div className="relative h-[420px] overflow-hidden rounded-2xl sm:h-[540px]">
              <Image
                src="/images/classroom.webp"
                alt="A presenter explaining a forex chart to colleagues in a meeting room"
                fill
                sizes="(min-width: 1024px) 560px, 90vw"
                className="object-cover object-left"
              />
            </div>
            <div className="absolute bottom-0 right-0 w-[min(320px,86%)] rounded-xl border border-white/10 bg-forest p-6 text-white shadow-lift">
              <p className="font-display text-lg font-bold">Our broker checklist</p>
              <ul className="mt-4 space-y-3" data-fx="stagger">
                {checklist.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <SectionHeading align="left" eyebrow="About us" title={<>Broker research, <Accent>made readable</Accent></>} />
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
            We explain how trading works and compare the brokers behind it in plain language, so you can weigh the costs, the risks and the offers
            for yourself.
          </p>
          <div className="mt-8 max-w-md rounded-xl border border-sage-deep bg-white/40 p-7">
            <h3 className="font-display text-lg font-bold">What we look at</h3>
            <ul className="mt-4 space-y-3" data-fx="stagger">
              {looksAt.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-muted">
                  <Play className="h-4 w-4 shrink-0 fill-emerald text-emerald" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8">
            <ButtonLink href="/brokers#how-we-compare" variant="outline">
              How we compare
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
