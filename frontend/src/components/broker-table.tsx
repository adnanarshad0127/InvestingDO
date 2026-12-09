import type { Broker } from "@/lib/api";
import { costRows, overviewRows } from "@/lib/broker-format";
import { SampleBadge } from "./sample-badge";
import { cn } from "@/lib/utils";

/** Every broker in one scrollable table; the first column stays visible on small screens. */
export function BrokerTable({ brokers }: { brokers: Broker[] }) {
  if (brokers.length === 0) return null;
  const groups = [
    { title: "Overview", rows: brokers.map(overviewRows) },
    { title: "Costs", rows: brokers.map(costRows) },
  ];
  const anySample = brokers.some((b) => b.is_sample);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h3 className="font-display text-xl font-bold">Full comparison</h3>
        {anySample && <SampleBadge />}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-forest text-white">
              <th scope="col" className="sticky left-0 z-10 bg-forest px-6 py-5 text-xs font-bold uppercase tracking-widest text-emerald">
                Feature
              </th>
              {brokers.map((b) => (
                <th key={b.slug} scope="col" className="px-6 py-5 font-display text-base font-bold">
                  {b.name}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.title}>
              <tr className="bg-sage-deep">
                <th colSpan={brokers.length + 1} scope="colgroup" className="sticky left-0 px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-forest-soft">
                  {g.title}
                </th>
              </tr>
              {g.rows[0].map((row, i) => (
                <tr key={row.label} className={cn(i % 2 === 0 ? "bg-white" : "bg-sage/60")}>
                  <th scope="row" className={cn("sticky left-0 z-10 px-6 py-4 font-medium text-muted", i % 2 === 0 ? "bg-white" : "bg-[#eef4f2]")}>
                    {row.label}
                  </th>
                  {g.rows.map((r, j) => (
                    <td key={brokers[j].slug} className="px-6 py-4 font-medium text-ink">
                      {r[i]?.value ?? "-"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">
        {anySample ? "Some figures are samples for layout only. " : ""}Check the broker&apos;s own website for current terms.
      </p>
    </div>
  );
}
