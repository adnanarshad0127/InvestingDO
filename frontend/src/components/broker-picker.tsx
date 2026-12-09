"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Broker } from "@/lib/api";
import { pairSlug } from "@/lib/broker-format";

/** Choose two brokers, then open the side-by-side page (one URL per pair, slugs in alphabetical order). */
export function BrokerPicker({ brokers, first = "", second = "" }: { brokers: Broker[]; first?: string; second?: string }) {
  const router = useRouter();
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);
  const ready = a && b && a !== b;
  const select = "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-emerald";

  return (
    <form
      className="grid gap-4 rounded-2xl border border-sage-deep bg-white p-6 shadow-soft sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) router.push(`/brokers/compare/${pairSlug(a, b)}`);
      }}
    >
      <label className="block text-xs font-bold uppercase tracking-wider text-muted">
        First broker
        <select className={`${select} mt-2 font-normal normal-case tracking-normal`} value={a} onChange={(e) => setA(e.target.value)}>
          <option value="">Choose…</option>
          {brokers.map((x) => (
            <option key={x.slug} value={x.slug} disabled={x.slug === b}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-bold uppercase tracking-wider text-muted">
        Second broker
        <select className={`${select} mt-2 font-normal normal-case tracking-normal`} value={b} onChange={(e) => setB(e.target.value)}>
          <option value="">Choose…</option>
          {brokers.map((x) => (
            <option key={x.slug} value={x.slug} disabled={x.slug === a}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={!ready}
        className="rounded-full bg-emerald px-7 py-3.5 text-[0.8rem] font-bold uppercase tracking-wide text-forest transition-colors hover:bg-emerald-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Compare
      </button>
    </form>
  );
}
