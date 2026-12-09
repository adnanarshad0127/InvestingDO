import type { Quote } from "./api";

/** How many rows have a usable number for `key`: the pool a ranking was actually taken from. */
export function rankedCount(rows: Quote[], key: "change_pct" | "volume"): number {
  return rows.filter((r) => typeof r[key] === "number").length;
}
