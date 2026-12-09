"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/*
  Build a candle from its four prices. Move a slider and the candle redraws; the notes underneath say what the shape
  shows. The prices are made-up points on a 0 to 100 scale. The rules keep the candle possible: the high can never be
  below the body and the low can never be above it.
*/
type Candle = { o: number; h: number; l: number; c: number };

const PRESETS: { label: string; v: Candle }[] = [
  { label: "Strong up", v: { o: 30, c: 75, h: 78, l: 28 } },
  { label: "Strong down", v: { o: 75, c: 30, h: 78, l: 27 } },
  { label: "Long upper wick", v: { o: 40, c: 48, h: 85, l: 36 } },
  { label: "Long lower wick", v: { o: 60, c: 54, h: 64, l: 15 } },
  { label: "Indecision", v: { o: 50, c: 51, h: 70, l: 30 } },
];

const y = (p: number) => 300 - p * 2.8;

/** Keeps the four prices possible after one of them moves. */
function settle(k: keyof Candle, v: number, s: Candle): Candle {
  const n = { ...s, [k]: v };
  const top = Math.max(n.o, n.c);
  const bot = Math.min(n.o, n.c);
  if (k === "h") n.h = Math.max(v, top);
  else if (k === "l") n.l = Math.min(v, bot);
  else {
    n.h = Math.max(n.h, top);
    n.l = Math.min(n.l, bot);
  }
  return n;
}

function Slider({ label, value, onChange, tone }: { label: string; value: number; onChange: (v: number) => void; tone?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between text-sm font-semibold">
        <span>{label}</span>
        <span className={cn("tabular-nums", tone ?? "text-mkt-text")}>{value}</span>
      </label>
      <input id={id} type="range" min={0} max={100} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full cursor-pointer accent-emerald" />
    </div>
  );
}

function describe({ o, h, l, c }: Candle): string[] {
  const body = Math.abs(c - o);
  const upper = h - Math.max(o, c);
  const lower = Math.min(o, c) - l;
  const out: string[] = [];
  if (body <= 3) out.push("Tiny body: buyers and sellers ended about even.");
  else out.push(c > o ? "Up candle: it closed above where it opened." : "Down candle: it closed below where it opened.");
  if (body >= 30) out.push("Long body: price moved far from open to close.");
  if (upper >= 15) out.push("Long upper wick: price rose higher, then fell back.");
  if (lower >= 15) out.push("Long lower wick: price dropped lower, then recovered.");
  return out;
}

export function CandleBuilder() {
  const [s, setS] = useState<Candle>(PRESETS[0].v);
  const up = s.c >= s.o;
  const col = up ? "#34d399" : "#ff7b7b";
  const top = Math.max(s.o, s.c);
  const bot = Math.min(s.o, s.c);

  // Names beside the candle, nudged apart so two close prices never overlap.
  const names = [
    { k: "High", v: s.h },
    { k: "Close", v: s.c },
    { k: "Open", v: s.o },
    { k: "Low", v: s.l },
  ]
    .sort((a, b) => y(a.v) - y(b.v))
    .reduce<{ k: string; v: number; ty: number }[]>((acc, n) => {
      const prev = acc[acc.length - 1];
      acc.push({ ...n, ty: Math.max(y(n.v), prev ? prev.ty + 26 : 0) });
      return acc;
    }, []);

  return (
    <div className="rounded-2xl border border-white/10 bg-mkt-panel p-4 text-mkt-text sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-base font-bold">Candle builder</h3>
        <p className="text-xs text-mkt-muted">Made-up prices on a 0 to 100 scale</p>
      </div>

      <div className="mt-4 grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <svg viewBox="0 0 320 320" role="img" aria-label={`A ${up ? "up" : "down"} candle with open ${s.o}, high ${s.h}, low ${s.l} and close ${s.c}`} className="mx-auto block h-64 w-full max-w-[340px] rounded-xl bg-mkt sm:h-72">
            {[25, 50, 75].map((g) => (
              <line key={g} x1={0} x2={320} y1={y(g)} y2={y(g)} stroke="#ffffff" strokeOpacity={0.06} />
            ))}
            <line x1={110} x2={110} y1={y(s.h)} y2={y(s.l)} stroke={col} strokeWidth={6} strokeLinecap="round" />
            <rect x={65} y={y(top)} width={90} height={Math.max(y(bot) - y(top), 4)} rx={5} fill={col} />
            {names.map((n) => (
              <g key={n.k}>
                <line x1={116} x2={160} y1={y(n.v)} y2={y(n.v)} stroke="#9fb2aa" strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="4 4" />
                <line x1={160} x2={176} y1={y(n.v)} y2={n.ty} stroke="#9fb2aa" strokeWidth={1.5} />
                <text x={182} y={n.ty + 5} fontSize={15} fontWeight={700} fill="#e7f0ec">
                  {n.k} <tspan fill="#9fb2aa">{n.v}</tspan>
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="space-y-1">
          <Slider label="Open" value={s.o} onChange={(v) => setS((p) => settle("o", v, p))} />
          <Slider label="Close" value={s.c} onChange={(v) => setS((p) => settle("c", v, p))} />
          <Slider label="High" value={s.h} onChange={(v) => setS((p) => settle("h", v, p))} />
          <Slider label="Low" value={s.l} onChange={(v) => setS((p) => settle("l", v, p))} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Example candles">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" onClick={() => setS(p.v)} className="min-h-11 rounded-full border border-white/20 px-4 text-xs font-bold text-mkt-muted transition-colors hover:border-emerald hover:text-mkt-text">
            {p.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-mkt-head p-4 text-sm leading-relaxed" role="status">
        <ul className="space-y-1">
          {describe(s).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-mkt-muted">
          Body {Math.abs(s.c - s.o)}, upper wick {s.h - top}, lower wick {bot - s.l}. A shape describes the past. It does not say what comes next.
        </p>
      </div>
    </div>
  );
}
