import { AlertTriangle } from "lucide-react";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

const signs = [
  { title: "Guaranteed profits", text: "No legitimate broker or signal seller can guarantee returns. Promises of fixed daily or weekly profits are a classic red flag." },
  { title: "Unsolicited contact", text: "Be careful with unexpected messages, calls or social-media DMs that push you towards a trading platform or a 'mentor'." },
  { title: "Pressure to deposit fast", text: "Countdown timers, 'last chance' offers and pushing you to deposit more are tactics to rush you before you can check anything." },
  { title: "No clear regulator", text: "Look for the regulator's name and a licence number, then check that number on the regulator's own public register, not on the broker's site." },
  { title: "Cloned or look-alike firms", text: "Scammers copy the names of licensed firms. Check the web address and company details against the regulator's register." },
  { title: "Withdrawal problems", text: "Repeated delays, new fees or demands for extra deposits before a withdrawal are serious warning signs. Test a small withdrawal early." },
];

export function ScamWarningSigns() {
  return (
    <section id="warning-signs" className="scroll-mt-24 bg-forest py-24 text-white">
      <div className="mx-auto max-w-[1170px] px-5">
        <Reveal>
          <SectionHeading tone="dark" eyebrow="Stay safe" title="Warning signs to watch for" lede="Whichever broker you choose, check these first." />
        </Reveal>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {signs.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 0.08}>
              <div data-fx="stagger" className="h-full rounded-2xl border border-white/10 bg-white/5 p-7">
                <AlertTriangle className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="mt-4 font-display text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
