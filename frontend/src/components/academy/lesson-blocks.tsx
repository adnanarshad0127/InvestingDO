import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import type { Block } from "@/content/academy";
import { LeverageCalculator, PipValueCalculator, PositionSizeCalculator, RiskRewardCalculator } from "./calculators";
import { cn } from "@/lib/utils";

const CALCS = {
  "pip-value": PipValueCalculator,
  leverage: LeverageCalculator,
  "position-size": PositionSizeCalculator,
  "risk-reward": RiskRewardCalculator,
} as const;

const TONES = {
  tip: { icon: Lightbulb, box: "border-emerald/40 bg-emerald/5", icn: "text-emerald-dark" },
  note: { icon: Info, box: "border-line bg-sage", icn: "text-forest" },
  risk: { icon: AlertTriangle, box: "border-down/30 bg-down/5", icn: "text-down" },
} as const;

export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5 text-[1.02rem] leading-[1.75] text-ink/90">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p":
            return <p key={i}>{b.text}</p>;
          case "h":
            return (
              <h3 key={i} className="!mt-9 font-display text-xl font-bold text-ink">
                {b.text}
              </h3>
            );
          case "ul":
            return (
              <ul key={i} className="space-y-2.5 pl-1">
                {b.items.map((it) => (
                  <li key={it} className="flex gap-3">
                    <span className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" aria-hidden="true" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="space-y-3">
                {b.items.map((it, j) => (
                  <li key={it} className="flex gap-3.5">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-emerald">{j + 1}</span>
                    <span>{it}</span>
                  </li>
                ))}
              </ol>
            );
          case "callout": {
            const tone = TONES[b.tone];
            const Icon = tone.icon;
            return (
              <aside key={i} className={cn("flex gap-4 rounded-2xl border p-5", tone.box)}>
                <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", tone.icn)} aria-hidden="true" />
                <div>
                  <p className="font-bold">{b.title}</p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-ink/80">{b.text}</p>
                </div>
              </aside>
            );
          }
          case "table":
            return (
              <div key={i} className="relative overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                  {b.caption && <caption className="border-b border-line bg-sage px-5 py-3 text-left text-xs font-semibold text-muted">{b.caption}</caption>}
                  <thead>
                    <tr className="bg-forest text-white">
                      {b.head.map((h, j) => (
                        <th key={j} scope="col" className="px-5 py-3 text-xs font-bold uppercase tracking-wider">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-t border-line even:bg-sage/50">
                        {r.map((c, k) => (
                          <td key={k} className={cn("px-5 py-3.5 align-top", k === 0 && "font-semibold")}>
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "calc": {
            const Calc = CALCS[b.kind];
            return <Calc key={i} />;
          }
        }
      })}
    </div>
  );
}
