"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

const fieldCls = "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-emerald";

function Shell({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="my-8 rounded-2xl border border-sage-deep bg-sage p-5 sm:p-7">
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <p className="mt-1 text-xs text-muted">{note}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Num({ label, value, onChange, step = "any", suffix }: { label: string; value: string; onChange: (v: string) => void; step?: string; suffix?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider text-muted">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input id={id} type="number" inputMode="decimal" step={step} min="0" value={value} onChange={(e) => onChange(e.target.value)} className={cn(fieldCls, suffix && "pr-12")} />
        {suffix && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">{suffix}</span>}
      </div>
    </div>
  );
}

function Out({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-xl bg-white px-4 py-3.5">
      <p className="text-xs text-muted">{label}</p>
      <p className={cn("mt-0.5 font-display tabular-nums", strong ? "text-2xl font-extrabold text-emerald-dark" : "text-lg font-bold")}>{value}</p>
    </div>
  );
}

const n = (s: string) => {
  const v = Number.parseFloat(s);
  return Number.isFinite(v) ? v : NaN;
};
const money = (v: number, d = 2) => (Number.isFinite(v) ? v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "-");
const Hint = ({ children }: { children: React.ReactNode }) => <p className="mt-3 text-sm text-muted">{children}</p>;

/* -------------------------------------------------------------- pip value */
const PAIRS = [
  { name: "EUR/USD", pip: 0.0001, usdBase: false },
  { name: "GBP/USD", pip: 0.0001, usdBase: false },
  { name: "AUD/USD", pip: 0.0001, usdBase: false },
  { name: "NZD/USD", pip: 0.0001, usdBase: false },
  { name: "USD/JPY", pip: 0.01, usdBase: true },
  { name: "USD/CHF", pip: 0.0001, usdBase: true },
  { name: "USD/CAD", pip: 0.0001, usdBase: true },
];

export function PipValueCalculator() {
  const [pair, setPair] = useState("EUR/USD");
  const [price, setPrice] = useState("1.1000");
  const [lots, setLots] = useState("1");
  const id = useId();
  const p = PAIRS.find((x) => x.name === pair) ?? PAIRS[0];
  const units = n(lots) * 100000;
  const priceN = n(price);
  const perPip = p.usdBase ? (units * p.pip) / priceN : units * p.pip;
  const valid = units > 0 && (!p.usdBase || priceN > 0);

  return (
    <Shell title="Pip value calculator" note="For a US dollar account. Enter the pair's current price from your platform; the figures below are examples.">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider text-muted">
            Pair
          </label>
          <select id={id} value={pair} onChange={(e) => setPair(e.target.value)} className={cn(fieldCls, "mt-1.5")}>
            {PAIRS.map((x) => (
              <option key={x.name}>{x.name}</option>
            ))}
          </select>
        </div>
        <Num label="Current price" value={price} onChange={setPrice} />
        <Num label="Lots" value={lots} onChange={setLots} suffix="lots" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Out label="Units traded" value={valid ? money(units, 0) : "-"} />
        <Out label="Value of 1 pip" value={valid ? `${money(perPip)} USD` : "-"} strong />
        <Out label="Value of 10 pips" value={valid ? `${money(perPip * 10)} USD` : "-"} />
      </div>
      <Hint>1 lot is 100,000 units. 0.10 is a mini lot and 0.01 a micro lot.</Hint>
    </Shell>
  );
}

/* --------------------------------------------------------------- leverage */
export function LeverageCalculator() {
  const [value, setValue] = useState("10000");
  const [lev, setLev] = useState("30");
  const [move, setMove] = useState("1");
  const [balance, setBalance] = useState("1000");
  const v = n(value), l = n(lev), m = n(move), b = n(balance);
  const ok = v > 0 && l >= 1;
  const margin = v / l;
  const pnl = (v * m) / 100;

  return (
    <Shell title="Leverage and margin calculator" note="Shows how the same price move weighs on your account at different leverage.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Num label="Position value" value={value} onChange={setValue} />
        <Num label="Leverage" value={lev} onChange={setLev} suffix=": 1" />
        <Num label="Price move" value={move} onChange={setMove} suffix="%" />
        <Num label="Account balance" value={balance} onChange={setBalance} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Out label="Margin needed" value={ok ? money(margin) : "-"} strong />
        <Out label="Profit or loss on the move" value={ok ? money(pnl) : "-"} />
        <Out label="That is this share of the margin" value={ok ? `${money((pnl / margin) * 100, 0)}%` : "-"} />
        <Out label="That is this share of your balance" value={ok && b > 0 ? `${money((pnl / b) * 100, 1)}%` : "-"} />
      </div>
      {ok && b > 0 && margin > b && <Hint>This position needs more margin than your balance. A broker would not let you open it.</Hint>}
      {ok && b > 0 && pnl >= b && <Hint>A loss of this size would wipe out your whole balance.</Hint>}
    </Shell>
  );
}

/* ---------------------------------------------------------- position size */
export function PositionSizeCalculator() {
  const [balance, setBalance] = useState("5000");
  const [riskPct, setRiskPct] = useState("1");
  const [stop, setStop] = useState("25");
  const [pipValue, setPipValue] = useState("10");
  const bal = n(balance), r = n(riskPct), s = n(stop), pv = n(pipValue);
  const ok = bal > 0 && r > 0 && s > 0 && pv > 0;
  const risk = (bal * r) / 100;
  const lots = risk / (s * pv);

  return (
    <Shell title="Position size calculator" note="Works in your account currency. Pip value is for one standard lot: about 10 for EUR/USD on a US dollar account.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Num label="Account balance" value={balance} onChange={setBalance} />
        <Num label="Risk per trade" value={riskPct} onChange={setRiskPct} suffix="%" />
        <Num label="Stop-loss distance" value={stop} onChange={setStop} suffix="pips" />
        <Num label="Pip value, 1 lot" value={pipValue} onChange={setPipValue} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Out label="Amount at risk" value={ok ? money(risk) : "-"} />
        <Out label="Position size" value={ok ? `${money(lots)} lots` : "-"} strong />
        <Out label="In units" value={ok ? money(lots * 100000, 0) : "-"} />
      </div>
      {ok && r > 5 && <Hint>Risking more than a few percent per trade makes a losing streak very costly. See the drawdown lesson.</Hint>}
    </Shell>
  );
}

/* ------------------------------------------------------------ risk:reward */
export function RiskRewardCalculator() {
  const [entry, setEntry] = useState("1.1000");
  const [stop, setStop] = useState("1.0975");
  const [target, setTarget] = useState("1.1050");
  const [pip, setPip] = useState("0.0001");
  const e = n(entry), s = n(stop), t = n(target), p = n(pip);
  const long = s < e;
  const sideOk = e > 0 && s > 0 && t > 0 && (long ? t > e : t < e && s > e);
  const risk = Math.abs(e - s);
  const reward = Math.abs(t - e);
  const ratio = reward / risk;
  const be = (risk / (risk + reward)) * 100;

  return (
    <Shell title="Risk-to-reward calculator" note="Enter any three prices. A stop below the entry makes it a long trade; a stop above makes it a short.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Num label="Entry price" value={entry} onChange={setEntry} />
        <Num label="Stop-loss" value={stop} onChange={setStop} />
        <Num label="Take-profit" value={target} onChange={setTarget} />
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted" htmlFor="rr-pip">
            Pip size
          </label>
          <select id="rr-pip" value={pip} onChange={(ev) => setPip(ev.target.value)} className={cn(fieldCls, "mt-1.5")}>
            <option value="0.0001">0.0001 (most pairs)</option>
            <option value="0.01">0.01 (JPY pairs)</option>
          </select>
        </div>
      </div>
      {sideOk && risk > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Out label="Risk" value={`${money(risk / p, 1)} pips`} />
          <Out label="Reward" value={`${money(reward / p, 1)} pips`} />
          <Out label="Risk : reward" value={`1 : ${money(ratio)}`} strong />
          <Out label="Break-even win rate" value={`${money(be, 1)}%`} />
        </div>
      ) : (
        <Hint>The take-profit must be on the other side of the entry from the stop-loss.</Hint>
      )}
    </Shell>
  );
}
