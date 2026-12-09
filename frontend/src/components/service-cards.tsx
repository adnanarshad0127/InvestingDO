import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessagesSquare } from "lucide-react";
import { Reveal } from "./reveal";
import { Accent, Kinetic } from "./fx-text";
import { SectionHeading } from "./section-heading";
import { GrowthIllustration } from "./growth-illustration";
import { ButtonLink } from "./button-link";

const services = [
  {
    n: 1,
    title: "Trading Academy",
    text: "A five-chapter roadmap from the basics to risk management, in plain English.",
    href: "/learn",
    image: "/images/candles.webp",
    alt: "Candlestick chart with buy and sell markers",
    // This picture has a pure-white background. Multiplying it with the card colour turns that white into the site's off-white.
    onWhite: true,
  },
  {
    n: 2,
    title: "Broker Comparison",
    text: "Spreads, fees, regulation and platforms laid out side by side.",
    href: "/brokers",
    image: "/images/about-laptop.webp",
    alt: "Illustration of a laptop showing a price chart and volume bars",
  },
  {
    n: 3,
    title: "Bonuses & Promotions",
    text: "Current sign-up offers with their conditions shown next to them.",
    href: "/bonuses",
    image: "/images/desk-night.webp",
    alt: "A trading desk with laptop, monitor and phone showing charts",
  },
];

export function ServiceCards() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-[1170px] px-5">
        <Reveal>
          <SectionHeading eyebrow="What we offer" title={<>Everything you need to <Accent>start trading smarter</Accent></>} />
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <article data-fx="stagger" data-kinetic-host className="group relative h-full rounded-2xl border border-line bg-white p-9 transition-all duration-300 hover:-translate-y-2 hover:shadow-lift">
                <Link href={s.href} className="absolute inset-0 z-20 rounded-2xl" aria-label={`${s.title}: explore`} />
                <p className="text-[0.7rem] font-bold uppercase tracking-widest text-muted/80">Service #{s.n}</p>
                <h3 className="mt-3 text-2xl font-bold leading-snug">
                  <Kinetic block from={700} to={800} className="fx-fill">
                    {s.title}
                  </Kinetic>
                </h3>
                <hr className="my-5 border-line" />
                <p className="text-sm leading-relaxed text-muted">{s.text}</p>
                <div className="relative isolate mt-7 h-48 overflow-hidden rounded-xl bg-white">
                  <Image
                    src={s.image}
                    alt={s.alt}
                    fill
                    sizes="(min-width: 1024px) 300px, (min-width: 768px) 45vw, 90vw"
                    className={`object-cover transition-transform duration-700 group-hover:scale-105${"onWhite" in s && s.onWhite ? " mix-blend-multiply" : ""}`}
                  />
                  <div className="absolute inset-0 bg-forest/0 transition-colors duration-300 group-hover:bg-forest/80" aria-hidden="true" />
                  <span className="absolute bottom-0 left-0 flex h-12 w-[7.5rem] items-center justify-center gap-2 rounded-tr-[1.6rem] bg-white text-[0.75rem] font-bold uppercase tracking-wide text-ink transition-all duration-300 group-hover:bottom-[calc(50%-1.5rem)] group-hover:left-[calc(50%-4.5rem)] group-hover:w-36 group-hover:rounded-full group-hover:bg-emerald group-hover:text-forest">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    Explore
                  </span>
                </div>
              </article>
            </Reveal>
          ))}

          <div className="hidden items-center justify-center lg:flex">
            <GrowthIllustration />
          </div>

          <Reveal delay={0.1} className="md:col-span-2">
            <div className="forest-gradient relative isolate flex h-full min-h-[320px] flex-col justify-center overflow-hidden rounded-2xl p-9 sm:p-12">
              <Image
                src="/images/hero-bonus.webp"
                alt=""
                fill
                sizes="(min-width: 1024px) 760px, 90vw"
                className="-z-10 object-cover opacity-25 mix-blend-luminosity"
              />
              <span className="mb-6 grid h-16 w-16 place-items-center rounded-full bg-white text-emerald">
                <MessagesSquare className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="max-w-md text-3xl font-bold leading-tight text-white sm:text-4xl">Not sure where to start?</h3>
              <p className="mt-3 max-w-md text-white/75">Begin with the learning roadmap, then compare brokers once you know what to look for.</p>
              <div className="mt-8">
                <ButtonLink href="/learn" variant="white">
                  Start here
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
