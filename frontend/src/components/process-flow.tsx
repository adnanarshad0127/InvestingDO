import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Reveal } from "./reveal";
import { Accent } from "./fx-text";
import { SectionHeading } from "./section-heading";
import { ButtonLink } from "./button-link";
import { CandleBackdrop } from "./candle-backdrop";

const steps = [
  { n: 1, title: "Learn the basics", text: "Work through the roadmap: pairs, pips, leverage, charts and risk.", href: "/learn", cta: "Open the roadmap" },
  { n: 2, title: "Compare brokers", text: "Line up costs, regulation and platforms before you pick one.", href: "/brokers", cta: "Compare brokers" },
  { n: 3, title: "Claim a bonus", text: "If an offer suits you, read its conditions first, then claim it.", href: "/bonuses", cta: "See bonuses" },
];

function StepCard({ step }: { step: (typeof steps)[number] }) {
  return (
    <div className="rounded-xl border border-white/15 p-2">
      <p className="py-2 text-center text-[0.7rem] font-bold uppercase tracking-widest text-emerald">Step #{step.n}</p>
      <div data-fx="stagger" className="rounded-lg bg-white p-6 text-center text-ink">
        <h3 className="font-display text-lg font-bold">{step.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
        <Link href={step.href} className="mt-4 inline-block text-sm font-bold text-emerald-dark underline-offset-4 hover:underline">
          {step.cta}
        </Link>
      </div>
    </div>
  );
}

export function ProcessFlow() {
  return (
    <section className="forest-gradient relative overflow-hidden py-24 text-white">
      <CandleBackdrop className="opacity-[0.07]" />
      <div className="relative mx-auto max-w-[1170px] px-5">
        <Reveal>
          <SectionHeading tone="dark" eyebrow="How it works" title={<>Your path in <Accent>three steps</Accent></>} />
        </Reveal>

        {/* Desktop: tree layout with connectors */}
        <div className="relative mx-auto mt-14 hidden h-[470px] max-w-[1000px] lg:block">
          <svg viewBox="0 0 1000 470" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
            <g fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
              <path d="M290 100 H167 V230" vectorEffect="non-scaling-stroke" />
              <path d="M710 100 H833 V230" vectorEffect="non-scaling-stroke" />
              <path d="M500 200 V300" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>

          <div className="absolute left-1/2 top-0 w-[420px] -translate-x-1/2 rounded-2xl border border-white/15 bg-white/5 p-8 text-center backdrop-blur-sm">
            <p className="font-display text-5xl font-black tracking-wide text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.4)]">ROADMAP</p>
            <p className="mt-3 text-sm text-white/70">From your first lesson to your first account.</p>
            <div className="mt-5">
              <ButtonLink href="/learn" variant="solid">
                Start learning
              </ButtonLink>
            </div>
          </div>

          {[
            { left: "16.7%", top: 212 },
            { left: "83.3%", top: 212 },
            { left: "50%", top: 280 },
          ].map((n) => (
            <span
              key={n.left}
              style={{ left: n.left, top: n.top }}
              className="absolute grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full border border-white/20 bg-forest text-white/70"
              aria-hidden="true"
            >
              <ChevronDown className="h-4 w-4" />
            </span>
          ))}

          <div className="absolute top-[260px] w-[26%] -translate-x-1/2" style={{ left: "16.7%" }}>
            <StepCard step={steps[0]} />
          </div>
          <div className="absolute top-[326px] w-[26%] -translate-x-1/2" style={{ left: "50%" }}>
            <StepCard step={steps[1]} />
          </div>
          <div className="absolute top-[260px] w-[26%] -translate-x-1/2" style={{ left: "83.3%" }}>
            <StepCard step={steps[2]} />
          </div>
        </div>

        {/* Mobile and tablet: simple stack */}
        <div className="mx-auto mt-12 max-w-md space-y-6 lg:hidden">
          {steps.map((s) => (
            <Reveal key={s.n}>
              <StepCard step={s} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
