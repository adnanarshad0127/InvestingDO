import { ArrowDownRight, ArrowUpRight, Clock, DatabaseZap, TriangleAlert } from "lucide-react";
import type { MarketMeta, Quote } from "@/lib/api";
import { cn } from "@/lib/utils";
import { BannerSlot } from "@/components/banner-slot";
import { AutoRefresh } from "@/components/auto-refresh";
import { FlashValue } from "@/components/flash-value";
import { Sparkline } from "./sparkline";

/*
  Shared pieces of the dark market pages (Stocks, ETFs, Futures, Currencies).
  Colours come from the --color-mkt-* tokens in globals.css, which scripts/check-contrast.mjs checks.
*/

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const stamp = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
/** "as of 14:05 UTC" from a snapshot time, or empty when there is none. */
export function asOfText(asOf: string | null | undefined): string {
  if (!asOf) return "";
  const d = new Date(asOf);
  return Number.isNaN(d.getTime()) ? "" : `as of ${clock.format(d)} UTC`;
}

export const fmtPrice = (v: number | null | undefined, digits = 2) =>
  typeof v === "number" ? v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits }) : "-";
export const fmtCompact = (v: number | null | undefined) => (typeof v === "number" ? compact.format(v) : "-");

/** The page body of every market page: a dark band under the hero with the usual width and spacing. */
export function MarketShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="border-t border-white/10 bg-mkt py-12 text-mkt-text sm:py-16">
      <div className="mx-auto max-w-[1170px] space-y-8 px-5">
        {/* Advertising: a strip at the top of every market page (config/banners.ts, slot "markets-wide"). */}
        <BannerSlot name="markets-wide" tone="dark" />
        {children}
      </div>
    </section>
  );
}

/** A dark card with a title and a one-line note, used around charts and widgets. */
export function MarketPanel({ title, note, children, className }: { title: string; note?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-white/10 bg-mkt-panel", className)}>
      <div className="border-b border-white/10 bg-mkt-head px-5 py-3.5">
        <h2 className="font-display text-base font-bold text-mkt-text">{title}</h2>
        {note && <p className="mt-1 text-xs leading-snug text-mkt-muted">{note}</p>}
      </div>
      <div className="p-2 sm:p-3">{children}</div>
    </section>
  );
}

/** Gain or loss as a small coloured pill. Colour is never the only signal: there is an arrow, a sign and a hidden "up" or "down". */
export function Pct({ value, className }: { value: number | null | undefined; className?: string }) {
  if (typeof value !== "number") return <span className="text-mkt-muted">-</span>;
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
        up ? "bg-mkt-up/[0.18] text-mkt-up" : "bg-mkt-down/[0.18] text-mkt-down",
        className,
      )}
    >
      <Icon className="hidden h-3.5 w-3.5 min-[400px]:block" aria-hidden="true" />
      <FlashValue value={value} text={`${up ? "+" : ""}${value.toFixed(2)}%`} />
      <span className="sr-only">{up ? " up" : " down"}</span>
    </span>
  );
}

/** One line under the page title: whether the market is open, when the numbers were taken, and a warning when they are old. */
export function MarketStatus({ meta, openLabel = "Market open", closedLabel = "Market closed" }: { meta: MarketMeta; openLabel?: string; closedLabel?: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/75">
      {/* Re-reads the numbers every minute while the market is open, so the price flashes have something to show. */}
      <AutoRefresh active={meta.market_open} />
      <span className="flex items-center gap-2">
        <span className={cn("h-2 w-2 rounded-full", meta.market_open ? "bg-emerald" : "bg-white/40")} aria-hidden="true" />
        {meta.market_open ? openLabel : closedLabel}
      </span>
      {meta.as_of && (
        <span className="flex items-center gap-2">
          <Clock className="h-4 w-4" aria-hidden="true" />
          Updated {stamp.format(new Date(meta.as_of))} UTC
        </span>
      )}
      {meta.stale && meta.available && <span className="rounded-full border border-gold/60 px-3 py-0.5 text-xs font-bold text-gold">Data may be out of date</span>}
    </p>
  );
}

/** Shown above the tables when the stored prices are old, so nobody mistakes them for live ones. */
export function StaleNotice({ meta }: { meta: MarketMeta | undefined }) {
  if (!meta?.stale || !meta.available || !meta.as_of) return null;
  return (
    <p role="status" className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-gold/10 px-5 py-3.5 text-sm leading-relaxed text-mkt-text">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
      <span>
        These prices were last updated {stamp.format(new Date(meta.as_of))} UTC and may not match the market right now. They refresh on their own while the site is running.
      </span>
    </p>
  );
}

export function Unavailable({ what }: { what: string }) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-white/20 bg-mkt-panel p-10 text-center">
      <DatabaseZap className="mx-auto h-10 w-10 text-mkt-muted" aria-hidden="true" />
      <h2 className="mt-4 font-display text-xl font-bold text-mkt-text">{what} are not available right now</h2>
      <p className="mt-2 text-sm leading-relaxed text-mkt-muted">
        Live market data is switched off, or the data provider has not answered yet. Please check again in a few minutes. If you run this site, see the market data section of the setup guide.
      </p>
    </div>
  );
}

type Col = "spark" | "price" | "change" | "pct" | "volume" | "cap" | "range52" | "sector";

/** A faint bar behind a row, as wide as the move is big. The two colours are the --color-mkt-up and --color-mkt-down tokens at 14%. */
function moveBar(pct: number | null | undefined, max: number): React.CSSProperties | undefined {
  if (typeof pct !== "number" || pct === 0) return undefined;
  const w = Math.max(3, Math.min(100, (Math.abs(pct) / max) * 100)).toFixed(1);
  const colour = pct > 0 ? "rgb(52 211 153 / 0.14)" : "rgb(255 123 123 / 0.14)";
  return { backgroundImage: `linear-gradient(90deg, ${colour} ${w}%, transparent ${w}%)` };
}

/** Where a price sits between its 52-week low and high, as a track with a dot, with the two numbers written out too. */
function RangeGauge({ price, low, high, digits }: { price: number; low?: number | null; high?: number | null; digits: number }) {
  if (typeof low !== "number" || typeof high !== "number" || high <= low) return <span className="text-mkt-muted">-</span>;
  const pos = Math.max(0, Math.min(1, (price - low) / (high - low)));
  return (
    <div className="ml-auto w-28 sm:w-40">
      <div role="img" aria-label={`${Math.round(pos * 100)}% of the way from the 52-week low to the 52-week high`} className="relative h-1.5 rounded-full bg-white/10">
        <span className="absolute inset-y-0 left-0 rounded-full bg-emerald/40" style={{ width: `${pos * 100}%` }} />
        <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-mkt-panel bg-mkt-text" style={{ left: `${pos * 100}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[0.7rem] tabular-nums text-mkt-muted">
        <span>{fmtPrice(low, digits)}</span>
        <span>{fmtPrice(high, digits)}</span>
      </div>
    </div>
  );
}

/**
 * Quote list drawn as a table (so screen readers get real rows and columns) but built to be scanned:
 * a trend line, a coloured % pill, volume as a bar and the 52-week position as a gauge.
 * `bars` adds the faint move bar behind each row. `note` says what the ranking is taken from,
 * and `asOf` is the time of the snapshot the numbers come from.
 */
export function QuoteTable({
  rows,
  title,
  cols = ["price", "pct"],
  digits = 2,
  caption,
  note,
  asOf,
  bars = false,
  empty,
}: {
  rows: Quote[];
  title: string;
  cols?: Col[];
  digits?: number;
  caption?: string;
  note?: string;
  asOf?: string | null;
  bars?: boolean;
  /** Shown instead of the table when there are no rows. Without it an empty list renders nothing. */
  empty?: string;
}) {
  if (!rows.length && !empty) return null;
  const stamp = asOfText(asOf);
  const maxPct = Math.max(...rows.map((r) => Math.abs(r.change_pct ?? 0)), 0.01);
  const maxVol = Math.max(...rows.map((r) => r.volume ?? 0), 1);
  const showSpark = cols.includes("spark") && rows.some((r) => (r.spark?.length ?? 0) > 1);
  const wide = cols.filter((c) => c !== "spark").length > 3;
  // Columns that stay on a phone: "change" and "sector" are hidden there. When more than three remain, the trend line goes too,
  // so the % change column is never pushed off the edge of a 360px screen.
  const dense = cols.filter((c) => c !== "change" && c !== "sector").length > 3;
  const sparkCell = dense ? "hidden sm:table-cell" : "";
  const nameMax = cn("max-w-[5rem] min-[380px]:max-w-[5.5rem] min-[440px]:max-w-[8rem] sm:max-w-[14rem]", dense && "max-w-[4.5rem] min-[380px]:max-w-[4.5rem]");
  const th = "px-2 py-3 font-bold sm:px-3";

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-mkt-panel">
      <div className="border-b border-white/10 bg-mkt-head px-5 py-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-display text-base font-bold text-mkt-text">{title}</h3>
          {stamp && <span className="text-xs text-mkt-muted">{stamp}</span>}
        </div>
        {note && <p className="mt-1 text-xs leading-snug text-mkt-muted">{note}</p>}
      </div>
      {!rows.length ? (
        <p className="px-5 py-8 text-center text-sm leading-relaxed text-mkt-muted">{empty}</p>
      ) : (
      <div className="relative overflow-x-auto">
        <table className={cn("w-full text-left text-sm", wide && "sm:min-w-[460px]")}>
          <caption className="sr-only">{caption ?? title}</caption>
          <thead>
            <tr className="text-xs uppercase tracking-wider text-mkt-muted">
              <th scope="col" className="px-3 py-3 font-bold sm:px-5">
                Symbol
              </th>
              {cols.includes("sector") && (
                <th scope="col" className={cn(th, "hidden sm:table-cell")}>
                  Sector
                </th>
              )}
              {showSpark && (
                <th scope="col" className={cn("px-1 py-3 text-right font-bold sm:px-3", sparkCell)}>
                  <span aria-hidden="true" className="sm:hidden">
                    1 mo.
                  </span>
                  <span className="sr-only sm:not-sr-only">1 month</span>
                </th>
              )}
              {cols.includes("price") && (
                <th scope="col" className={cn(th, "text-right")}>
                  Price
                </th>
              )}
              {cols.includes("change") && (
                <th scope="col" className={cn(th, "hidden text-right sm:table-cell")}>
                  Change
                </th>
              )}
              {cols.includes("pct") && (
                <th scope="col" className={cn(th, "text-right")}>
                  % change
                </th>
              )}
              {cols.includes("volume") && (
                <th scope="col" className={cn(th, "text-right")}>
                  Volume
                </th>
              )}
              {cols.includes("cap") && (
                <th scope="col" className={cn(th, "text-right")}>
                  Market cap
                </th>
              )}
              {cols.includes("range52") && (
                <th scope="col" className="px-3 py-3 text-right font-bold sm:px-5">
                  52-week range
                </th>
              )}
            </tr>
          </thead>
          <tbody data-fx="stagger">
            {rows.map((r) => (
              <tr key={r.symbol} className="border-t border-white/10 transition-colors hover:bg-white/[0.03]" style={bars ? moveBar(r.change_pct, maxPct) : undefined}>
                <th scope="row" className="px-3 py-3 text-left font-semibold text-mkt-text sm:px-5">
                  {r.symbol}
                  {r.name && <span className={cn("block truncate text-xs font-normal text-mkt-muted", nameMax)}>{r.name}</span>}
                </th>
                {cols.includes("sector") && <td className="hidden px-3 py-3 text-mkt-muted sm:table-cell">{r.sector || "-"}</td>}
                {showSpark && (
                  <td className={cn("px-1 py-3 sm:px-3", sparkCell)}>
                    {(r.spark?.length ?? 0) > 1 ? <Sparkline values={r.spark} className="ml-auto w-10 min-[380px]:w-12 sm:w-24" /> : <span className="block text-right text-mkt-muted">-</span>}
                  </td>
                )}
                {cols.includes("price") && (
                  <td className="px-2 py-3 text-right tabular-nums sm:px-3">
                    <FlashValue value={r.price} text={fmtPrice(r.price, digits)} />
                  </td>
                )}
                {cols.includes("change") && (
                  <td className="hidden px-3 py-3 text-right tabular-nums sm:table-cell">
                    <FlashValue value={r.change} text={fmtPrice(r.change, digits)} />
                  </td>
                )}
                {cols.includes("pct") && (
                  <td className="px-2 py-3 text-right sm:px-3">
                    <Pct value={r.change_pct} />
                  </td>
                )}
                {cols.includes("volume") && (
                  <td className="px-3 py-3">
                    <div className="ml-auto flex items-center justify-end gap-2 sm:w-28">
                      <span className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-white/10 sm:block" aria-hidden="true">
                        <span className="block h-full rounded-full bg-emerald/70" style={{ width: `${Math.max(2, ((r.volume ?? 0) / maxVol) * 100)}%` }} />
                      </span>
                      <span className="text-right tabular-nums sm:w-12">{fmtCompact(r.volume)}</span>
                    </div>
                  </td>
                )}
                {cols.includes("cap") && <td className="px-3 py-3 text-right tabular-nums">{fmtCompact(r.market_cap)}</td>}
                {cols.includes("range52") && (
                  <td className="px-3 py-3 sm:px-5">
                    <RangeGauge price={r.price} low={r.week52_low} high={r.week52_high} digits={digits} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}

/**
 * Headline numbers for the main indices: the level, the day's move and a one-month trend line.
 * Five cards sit in one row on a desktop; on a phone they sit two by two with the odd one full width.
 */
export function IndexCards({ rows, digits = 2 }: { rows: Quote[]; digits?: number }) {
  if (!rows.length) return null;
  return (
    <ul data-fx="stagger" className="grid grid-cols-2 gap-3 md:[grid-template-columns:repeat(auto-fit,minmax(10.5rem,1fr))] [&>li:last-child:nth-child(odd)]:col-span-2 md:[&>li:last-child:nth-child(odd)]:col-span-1">
      {rows.map((r) => (
        <li key={r.symbol} className="flex flex-col rounded-2xl border border-white/10 bg-mkt-panel p-4 sm:p-5">
          <p className="min-h-[2.75em] text-[0.7rem] font-bold uppercase leading-snug tracking-wider text-mkt-muted">{r.name || r.symbol}</p>
          <p className="mt-2 font-display text-xl font-bold tabular-nums text-mkt-text sm:text-2xl">
            <FlashValue value={r.price} text={fmtPrice(r.price, digits)} />
          </p>
          <div className="mt-2 flex items-end justify-between gap-2">
            <Pct value={r.change_pct} />
            <Sparkline values={r.spark} className="h-8 w-16 sm:w-20" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Average move by sector or asset class, as a coloured bar list. Each average is equal-weighted (every
 * stock or fund counts the same whatever its size) and the small number after the name is how many there are.
 */
export function AverageBars({ rows, label, unit = "stocks", asOf }: { rows: { name: string; value: number; count: number }[]; label: string; unit?: string; asOf?: string | null }) {
  if (!rows.length) return null;
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 0.01);
  const total = rows.reduce((n, r) => n + r.count, 0);
  const stamp = asOfText(asOf);
  return (
    <div className="rounded-2xl border border-white/10 bg-mkt-panel p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-display text-base font-bold text-mkt-text">{label}</h3>
        {stamp && <span className="text-xs text-mkt-muted">{stamp}</span>}
      </div>
      <p className="mt-1 text-xs leading-snug text-mkt-muted">
        Equal-weighted average of the {total} {unit} tracked here: each one counts the same, whatever its size. The number beside each name is how many it covers. Not an official index.
      </p>
      <ul className="mt-5 space-y-3">
        {rows.map((r) => (
          <li key={r.name} className="grid grid-cols-[minmax(6.5rem,11rem)_1fr_5rem] items-center gap-3 text-sm">
            <span className="truncate text-mkt-text" title={`${r.name} (${r.count} ${unit})`}>
              {r.name} <span className="text-xs text-mkt-muted">{r.count}</span>
            </span>
            <span className="relative h-2.5 rounded-full bg-white/10" aria-hidden="true">
              <span className={cn("absolute inset-y-0 rounded-full", r.value >= 0 ? "left-1/2 bg-mkt-up" : "right-1/2 bg-mkt-down")} style={{ width: `${(Math.abs(r.value) / max) * 50}%` }} />
              <span className="absolute inset-y-[-3px] left-1/2 w-px bg-white/25" />
            </span>
            <Pct value={r.value} className="justify-self-end" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DataNote() {
  return <p className="pt-2 text-center text-xs leading-relaxed text-mkt-muted">Prices may be delayed and come from third-party data providers. For information only, not a trading signal or advice.</p>;
}
