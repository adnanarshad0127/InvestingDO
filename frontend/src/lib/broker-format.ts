import type { Broker } from "@/lib/api";
import { checkedStatus } from "./freshness";

export { formatDate } from "./format-date";

export type Row = { label: string; value: string };

export const dash = (v?: string | null) => (v && v.trim() ? v.trim() : "-");

export function formatUsd(n: number | null | undefined): string {
  if (n === null || n === undefined) return "-";
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export function formatPips(n: number | null | undefined): string {
  return n === null || n === undefined ? "-" : `${n} ${n === 1 ? "pip" : "pips"}`;
}

/**
 * The headline of a leverage figure for a small space: "Up to 1:500 (1:30 for ASIC clients)" -> "1:500".
 * The card label already says "Max. leverage", so "Up to" is left out.
 * The full text is still shown in a tooltip and on the review page.
 */
export function leverageHeadline(v?: string | null): string {
  const t = (v ?? "").trim();
  if (!t) return "-";
  if (/unlimited/i.test(t)) return "Unlimited";
  if (/^varies/i.test(t)) return "Varies";
  const ratios = t.match(/1:\d[\d,]*/g);
  if (ratios) return `1:${Math.max(...ratios.map((r) => Number(r.slice(2).replace(/,/g, ""))))}`;
  return t.length > 16 ? `${t.slice(0, 14).trimEnd()}...` : t;
}

export function overviewRows(b: Broker): Row[] {
  return [
    { label: "Regulation", value: b.regulators.length ? b.regulators.join(", ") : "-" },
    { label: "Min. deposit", value: formatUsd(b.min_deposit_usd) },
    { label: "Max. leverage", value: dash(b.max_leverage) },
    { label: "Platforms", value: b.platforms.length ? b.platforms.join(", ") : "-" },
    { label: "Welcome bonus", value: dash(b.welcome_bonus) },
    { label: "Withdrawals", value: dash(b.withdrawal_speed) },
    { label: "Details last checked", value: checkedStatus(b.reviewed_on).text },
  ];
}

export function costRows(b: Broker): Row[] {
  return [
    { label: "Typical EUR/USD spread", value: formatPips(b.spread_eurusd_pips) },
    { label: "Commission per lot", value: dash(b.commission) },
    { label: "Deposit fee", value: dash(b.deposit_fee) },
    { label: "Withdrawal fee", value: dash(b.withdrawal_fee) },
    { label: "Inactivity fee", value: dash(b.inactivity_fee) },
  ];
}

/** The pair URL always lists slugs alphabetically, so a-vs-b and b-vs-a are one page. */
export function pairSlug(a: string, b: string): string {
  const [x, y] = [a, b].sort();
  return `${x}-vs-${y}`;
}

export function findPair(brokers: Broker[], pair: string): [Broker, Broker] | null {
  for (const a of brokers) {
    for (const b of brokers) {
      if (a.slug !== b.slug && `${a.slug}-vs-${b.slug}` === pair) return [a, b];
    }
  }
  return null;
}
