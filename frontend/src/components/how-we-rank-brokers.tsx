import { FileCheck2, Headphones, Landmark, MonitorSmartphone, Percent, Wallet } from "lucide-react";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const criteria = [
  { icon: Landmark, title: "Regulation and safety", text: "Which regulators supervise the broker, whether client money is kept separate from company money, and which compensation schemes apply." },
  { icon: Percent, title: "Total trading costs", text: "Spreads, commissions, overnight swaps and account fees, so you compare the full cost and not just the headline spread." },
  { icon: MonitorSmartphone, title: "Platforms and execution", text: "Which platforms are offered, how orders are executed and whether the tools suit beginners or active traders." },
  { icon: Wallet, title: "Deposits and withdrawals", text: "Minimum deposits, payment methods, fees and how long withdrawals usually take." },
  { icon: Headphones, title: "Support and education", text: "When support is available, how easy it is to reach, and what learning material comes with the account." },
  { icon: FileCheck2, title: "Bonuses and their terms", text: "What an offer requires before you can withdraw, and whether it is even available where you live." },
];

export function HowWeRankBrokers() {
  return (
    <section id="how-we-compare" className="scroll-mt-24 bg-white py-24">
      <div className="mx-auto max-w-[1170px] px-5">
        <Reveal>
          <SectionHeading eyebrow="Our method" title="How we compare brokers" lede="Six things we look at, in roughly the order they matter when you are choosing where to open an account." />
        </Reveal>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {criteria.map((c, i) => {
            const Icon = c.icon;
            return (
              <Reveal key={c.title} delay={(i % 3) * 0.08}>
                <div data-fx="stagger" className="h-full rounded-2xl border border-line p-8 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-emerald bg-sage text-forest">
                    <Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-bold">{c.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{c.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mx-auto mt-10 max-w-3xl rounded-2xl border border-gold/40 bg-gold/10 px-6 py-5 text-sm leading-relaxed text-ink">
          <strong>About the order of the list.</strong> Brokers marked <em>Featured partner</em> pay us a commission when you open an account through our links, and they are
          shown first by default. That is a commercial arrangement, not a ranking of quality. Use the sort menu to order the list by cost, deposit or rating instead.
        </p>
      </div>
    </section>
  );
}
