"use client";

import { useState } from "react";
import type { Bonus } from "@/lib/api";
import { BONUS_GRID_WITH_BROKER, BonusRow } from "./bonus-row";
import { SampleBadge } from "./sample-badge";
import { cn } from "@/lib/utils";

/** Filter chips (by type), a broker picker and the offers as slim rows. The offers come from the database (edit them at /admin/bonuses). */
export function BonusBoard({ bonuses }: { bonuses: Bonus[] }) {
  const types = ["All", ...Array.from(new Set(bonuses.map((b) => b.bonus_type)))];
  const brokerNames = Array.from(new Set(bonuses.map((b) => b.broker_name))).sort((a, b) => a.localeCompare(b));
  const [filter, setFilter] = useState("All");
  const [broker, setBroker] = useState("");
  const shown = bonuses.filter((b) => (filter === "All" || b.bonus_type === filter) && (!broker || b.broker_name === broker));
  const anySample = bonuses.some((b) => b.is_sample);

  if (bonuses.length === 0) {
    return <p className="rounded-2xl border border-dashed border-sage-deep bg-white p-10 text-center text-muted">No offers are listed right now. Check back soon.</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Filter by bonus type">
          {types.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={filter === t}
              onClick={() => setFilter(t)}
              className={cn("rounded-full px-5 py-2 text-sm font-semibold transition-colors", filter === t ? "bg-emerald text-forest" : "bg-white text-muted hover:text-ink")}
            >
              {t}
            </button>
          ))}
        </div>
        {brokerNames.length > 1 && (
          <label className="ml-auto flex items-center gap-2 text-sm text-muted">
            <span className="font-semibold">Broker</span>
            <select
              value={broker}
              onChange={(e) => setBroker(e.target.value)}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink outline-offset-2"
            >
              <option value="">All brokers</option>
              {brokerNames.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
        {anySample && <SampleBadge className={brokerNames.length > 1 ? undefined : "ml-auto"} />}
      </div>

      <p className="mt-4 text-sm text-muted" aria-live="polite">
        Showing {shown.length} of {bonuses.length} {bonuses.length === 1 ? "offer" : "offers"}. Open a row to see every condition.
      </p>

      {shown.length > 0 && (
        <div aria-hidden="true" className={cn("mt-3 hidden gap-4 px-5 pb-1 text-[0.65rem] font-bold uppercase tracking-wider text-muted lg:grid", BONUS_GRID_WITH_BROKER)}>
          <span>Broker</span>
          <span>Offer</span>
          <span>Key conditions</span>
          <span>Status</span>
          <span />
        </div>
      )}

      {/* The key forces the rows to start closed again (or open, for a single broker) whenever the filter changes. */}
      <div key={`${filter}|${broker}`} className="mt-2 space-y-2.5 lg:mt-0">
        {shown.map((b) => (
          <BonusRow key={b.id} b={b} headingLevel={2} defaultOpen={Boolean(broker) && shown.length <= 3} />
        ))}
      </div>

      {shown.length === 0 && (
        <p className="mt-6 rounded-2xl border border-dashed border-sage-deep bg-white p-8 text-center text-muted">No offers match that choice. Try another type or broker.</p>
      )}
    </div>
  );
}
