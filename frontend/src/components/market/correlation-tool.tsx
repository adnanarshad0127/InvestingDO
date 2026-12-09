"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { api, ClientApiError } from "@/lib/client-api";
import { cn } from "@/lib/utils";

const PAIRS = ["EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF", "AUD/USD", "USD/CAD", "NZD/USD", "EUR/GBP", "EUR/JPY", "GBP/JPY", "EUR/CHF", "AUD/JPY", "AUD/NZD", "EUR/AUD"];
const WINDOWS = [30, 90, 180, 365];

type Result = { pair1: string; pair2: string; days: number; correlation: number; observations: number; from: string; to: string; method: string; source: string };

function describe(c: number): string {
  const a = Math.abs(c);
  const strength = a >= 0.7 ? "strong" : a >= 0.4 ? "moderate" : "weak";
  if (a < 0.2) return "Little or no relationship over this period.";
  return `A ${strength} ${c > 0 ? "positive" : "negative"} relationship: they have tended to move ${c > 0 ? "in the same direction" : "in opposite directions"}.`;
}

const sel = "mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald";

export function CorrelationTool() {
  const [p1, setP1] = useState("EUR/USD");
  const [p2, setP2] = useState("GBP/USD");
  const [days, setDays] = useState(90);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const id1 = useId();
  const id2 = useId();
  const id3 = useId();

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (p1 === p2) {
      setError("Choose two different pairs.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      setResult(await api<Result>(`/correlation?pair1=${encodeURIComponent(p1)}&pair2=${encodeURIComponent(p2)}&days=${days}`));
    } catch (err) {
      setResult(null);
      setError(err instanceof ClientApiError ? (err.status === 401 ? "Your session has ended. Please log in again." : err.message) : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const c = result?.correlation ?? 0;

  return (
    <div>
      <form onSubmit={run} className="grid gap-4 sm:grid-cols-4">
        <div>
          <label htmlFor={id1} className="block text-xs font-bold uppercase tracking-wider text-muted">First pair</label>
          <select id={id1} value={p1} onChange={(e) => setP1(e.target.value)} className={sel}>
            {PAIRS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={id2} className="block text-xs font-bold uppercase tracking-wider text-muted">Second pair</label>
          <select id={id2} value={p2} onChange={(e) => setP2(e.target.value)} className={sel}>
            {PAIRS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={id3} className="block text-xs font-bold uppercase tracking-wider text-muted">Period</label>
          <select id={id3} value={days} onChange={(e) => setDays(Number(e.target.value))} className={sel}>
            {WINDOWS.map((d) => <option key={d} value={d}>{d} days</option>)}
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald px-6 py-3 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Calculate
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-down/30 bg-down/5 px-4 py-3 text-sm font-medium text-down">
          {error}{" "}
          {error.includes("log in") && <Link href="/login?next=/analysis" className="underline">Log in</Link>}
        </p>
      )}

      {result && (
        <div role="status" className="mt-6 rounded-2xl bg-sage p-6">
          <p className="text-sm text-muted">{result.pair1} and {result.pair2}, last {result.days} days</p>
          <p className={cn("mt-1 font-display text-5xl font-extrabold tabular-nums", c >= 0 ? "text-up" : "text-down")}>{c > 0 ? "+" : ""}{c.toFixed(2)}</p>
          <div className="relative mt-4 h-2.5 rounded-full bg-white" aria-hidden="true">
            <span className={cn("absolute inset-y-0 rounded-full", c >= 0 ? "left-1/2 bg-up" : "right-1/2 bg-down")} style={{ width: `${Math.abs(c) * 50}%` }} />
            <span className="absolute inset-y-[-4px] left-1/2 w-px bg-ink/30" />
          </div>
          <p className="mt-2 flex justify-between text-[0.7rem] text-muted" aria-hidden="true"><span>-1 opposite</span><span>0</span><span>+1 together</span></p>
          <p className="mt-4 font-semibold">{describe(c)}</p>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {result.method}, {result.observations} daily observations from {result.from} to {result.to}. Source: {result.source}. Correlations change over time and describe the past, not the future.
          </p>
        </div>
      )}
    </div>
  );
}
