"use client";

import { useMemo, useState } from "react";
import type { Broker } from "@/lib/api";
import { BrokerCard } from "./broker-card";
import { cn } from "@/lib/utils";

type Sort = "recommended" | "deposit" | "spread" | "rating";

const selectClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-emerald";

/** Filters and sorting for the broker list. Everything runs in the browser on the data the page already has. */
export function BrokerDirectory({ brokers }: { brokers: Broker[] }) {
  const [regulator, setRegulator] = useState("");
  const [platform, setPlatform] = useState("");
  const [maxDeposit, setMaxDeposit] = useState("");
  const [bonusOnly, setBonusOnly] = useState(false);
  const [tightSpread, setTightSpread] = useState(false);
  const [sort, setSort] = useState<Sort>("recommended");

  const regulators = useMemo(() => [...new Set(brokers.flatMap((b) => b.regulators))].sort(), [brokers]);
  const platforms = useMemo(() => [...new Set(brokers.flatMap((b) => b.platforms))].sort(), [brokers]);

  const shown = useMemo(() => {
    const list = brokers.filter((b) => {
      if (regulator && !b.regulators.includes(regulator)) return false;
      if (platform && !b.platforms.includes(platform)) return false;
      if (maxDeposit && (b.min_deposit_usd === null || b.min_deposit_usd > Number(maxDeposit))) return false;
      if (bonusOnly && !(b.welcome_bonus.trim() && !/^(none|not offered|no\b)/i.test(b.welcome_bonus.trim()))) return false;
      if (tightSpread && (b.spread_eurusd_pips === null || b.spread_eurusd_pips > 0.5)) return false;
      return true;
    });
    const asc = (v: number | null) => (v === null ? Number.POSITIVE_INFINITY : v);
    if (sort === "deposit") list.sort((a, b) => asc(a.min_deposit_usd) - asc(b.min_deposit_usd));
    if (sort === "spread") list.sort((a, b) => asc(a.spread_eurusd_pips) - asc(b.spread_eurusd_pips));
    if (sort === "rating") list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
    return list;
  }, [brokers, regulator, platform, maxDeposit, bonusOnly, tightSpread, sort]);

  const filtersActive = Boolean(regulator || platform || maxDeposit || bonusOnly || tightSpread);
  const reset = () => {
    setRegulator("");
    setPlatform("");
    setMaxDeposit("");
    setBonusOnly(false);
    setTightSpread(false);
  };

  return (
    <div>
      <div className="rounded-2xl border border-sage-deep bg-white p-5 shadow-soft">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
            Regulator
            <select className={cn(selectClass, "mt-2 font-normal normal-case tracking-normal")} value={regulator} onChange={(e) => setRegulator(e.target.value)}>
              <option value="">Any</option>
              {regulators.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
            Platform
            <select className={cn(selectClass, "mt-2 font-normal normal-case tracking-normal")} value={platform} onChange={(e) => setPlatform(e.target.value)}>
              <option value="">Any</option>
              {platforms.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
            Minimum deposit
            <select className={cn(selectClass, "mt-2 font-normal normal-case tracking-normal")} value={maxDeposit} onChange={(e) => setMaxDeposit(e.target.value)}>
              <option value="">Any</option>
              <option value="50">$50 or less</option>
              <option value="100">$100 or less</option>
              <option value="250">$250 or less</option>
              <option value="500">$500 or less</option>
            </select>
          </label>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted">
            Sort by
            <select className={cn(selectClass, "mt-2 font-normal normal-case tracking-normal")} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="recommended">Default order</option>
              <option value="deposit">Lowest minimum deposit</option>
              <option value="spread">Lowest EUR/USD spread</option>
              <option value="rating">Highest rating</option>
            </select>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3" role="group" aria-label="Quick filters">
          {[
            { label: "Has a bonus or promotion", on: bonusOnly, toggle: () => setBonusOnly((v) => !v) },
            { label: "Spread 0.5 pips or less", on: tightSpread, toggle: () => setTightSpread((v) => !v) },
          ].map((c) => (
            <button
              key={c.label}
              type="button"
              aria-pressed={c.on}
              onClick={c.toggle}
              className={cn("rounded-full px-5 py-2 text-sm font-semibold transition-colors", c.on ? "bg-emerald text-forest" : "border border-line text-muted hover:text-ink")}
            >
              {c.label}
            </button>
          ))}
          {filtersActive && (
            <button type="button" onClick={reset} className="text-sm font-semibold text-emerald-dark underline-offset-4 hover:underline">
              Clear filters
            </button>
          )}
          <p className="ml-auto text-sm text-muted" aria-live="polite">
            Showing {shown.length} of {brokers.length}
          </p>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-sage-deep p-10 text-center text-muted">No brokers match those filters. Try clearing one.</p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((b, i) => (
            <BrokerCard key={b.slug} broker={b} rank={sort === "recommended" && !filtersActive ? i + 1 : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
