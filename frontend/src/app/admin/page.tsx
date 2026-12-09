import Link from "next/link";
import { AlertTriangle, ArrowRight, MousePointerClick } from "lucide-react";
import { adminGet } from "@/lib/admin-api";
import type { AdminBroker, AdminLead, AdminUser, Bonus } from "@/lib/api";

function Stat({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export default async function AdminHome() {
  const [brokers, bonuses, users, leads] = await Promise.all([
    adminGet<AdminBroker[]>("/brokers"),
    adminGet<Bonus[]>("/bonuses"),
    adminGet<AdminUser[]>("/users"),
    adminGet<AdminLead[]>("/leads"),
  ]);

  const sum = (k: keyof AdminBroker["clicks"]) => brokers.reduce((n, b) => n + b.clicks[k], 0);
  const shown = brokers.filter((b) => b.is_active);
  const noLink = shown.filter((b) => !b.has_referral_link && !b.is_sample);
  const samples = brokers.filter((b) => b.is_sample && b.is_active);
  const unsynced = leads.filter((l) => !l.sent_to_sheet).length;

  const todos: string[] = [];
  if (samples.length) todos.push(`${samples.length} sample broker${samples.length > 1 ? "s are" : " is"} still shown to visitors. Replace them with real brokers, then hide or delete the samples.`);
  if (noLink.length) todos.push(`${noLink.length} shown broker${noLink.length > 1 ? "s have" : " has"} no referral link, so their Apply button goes to the broker's plain website: ${noLink.map((b) => b.name).join(", ")}.`);
  if (bonuses.some((b) => b.is_sample && b.is_active)) todos.push("Sample bonuses are still shown. Add real offers and remove the samples.");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold">Overview</h1>
        <p className="mt-1 text-muted">What is on the site and how people are using it.</p>
      </div>

      {todos.length > 0 && (
        <div className="rounded-2xl border border-gold/50 bg-gold/10 p-6">
          <p className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-5 w-5 text-gold" aria-hidden="true" /> To do
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
            {todos.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      <section aria-labelledby="clicks-h">
        <h2 id="clicks-h" className="mb-4 flex items-center gap-2 font-display text-xl font-bold">
          <MousePointerClick className="h-5 w-5 text-emerald" aria-hidden="true" /> Apply-button clicks
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Today" value={sum("today")} hint="Since midnight UTC" />
          <Stat label="Last 7 days" value={sum("days_7")} />
          <Stat label="Last 30 days" value={sum("days_30")} />
          <Stat label="All time" value={sum("total")} hint="Bots are not counted" />
        </div>
      </section>

      <section aria-labelledby="site-h">
        <h2 id="site-h" className="mb-4 font-display text-xl font-bold">On the site</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Brokers shown" value={shown.length} hint={`${brokers.length - shown.length} hidden, ${brokers.filter((b) => b.is_partner).length} featured partners`} />
          <Stat label="Bonuses shown" value={bonuses.filter((b) => b.is_active).length} />
          <Stat label="Members" value={users.length} />
          <Stat label="Agent requests" value={leads.length >= 500 ? "500+" : leads.length} hint={unsynced ? `${unsynced} not yet in the Google Sheet` : "All sent to the sheet or none yet"} />
        </div>
      </section>

      <section aria-labelledby="top-h">
        <h2 id="top-h" className="mb-4 font-display text-xl font-bold">Clicks by broker</h2>
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="bg-sage text-xs uppercase tracking-wider text-muted">
                <th scope="col" className="px-5 py-3 font-bold">Broker</th>
                <th scope="col" className="px-3 py-3 text-right font-bold">Today</th>
                <th scope="col" className="px-3 py-3 text-right font-bold">7 days</th>
                <th scope="col" className="px-3 py-3 text-right font-bold">30 days</th>
                <th scope="col" className="px-5 py-3 text-right font-bold">Total</th>
              </tr>
            </thead>
            <tbody>
              {[...brokers].sort((a, b) => b.clicks.days_30 - a.clicks.days_30).map((b) => (
                <tr key={b.id} className="border-t border-line">
                  <th scope="row" className="px-5 py-3 text-left font-semibold">
                    <Link href={`/admin/brokers/${b.id}`} className="hover:text-emerald-dark">{b.name}</Link>
                    {!b.is_active && <span className="ml-2 text-xs font-normal text-muted">(hidden)</span>}
                  </th>
                  <td className="px-3 py-3 text-right tabular-nums">{b.clicks.today}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{b.clicks.days_7}</td>
                  <td className="px-3 py-3 text-right tabular-nums">{b.clicks.days_30}</td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums">{b.clicks.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        {[
          ["/admin/brokers", "Manage brokers"],
          ["/admin/bonuses", "Manage bonuses"],
          ["/admin/requests", "Read agent requests"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-white hover:bg-emerald hover:text-forest">
            {label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}
