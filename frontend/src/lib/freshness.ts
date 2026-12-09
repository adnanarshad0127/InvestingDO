import { formatDate } from "./format-date";
import { DATA_STALE_AFTER_DAYS } from "./site-config";

const DAY_MS = 86_400_000;

/** Midnight UTC of an ISO date (YYYY-MM-DD), or null when it is not one. */
function dayNumber(iso: string | null | undefined): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

function today(now: Date): number {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

export type Checked = {
  state: "unchecked" | "fresh" | "stale";
  /** Whole days since the date, or null when there is none. */
  days: number | null;
  /** One short line for a card or table cell. */
  text: string;
};

/** "Checked 12 Oct 2026", "Not yet date-checked", or a reminder once the date is older than DATA_STALE_AFTER_DAYS. */
export function checkedStatus(iso: string | null | undefined, now: Date = new Date()): Checked {
  const d = dayNumber(iso);
  if (d === null) return { state: "unchecked", days: null, text: "Not yet date-checked" };
  const days = Math.floor((today(now) - d) / DAY_MS);
  const label = formatDate(iso);
  if (days > DATA_STALE_AFTER_DAYS) {
    return { state: "stale", days, text: `Checked ${label}. Over ${DATA_STALE_AFTER_DAYS} days ago, so confirm it on the broker's site` };
  }
  return { state: "fresh", days, text: `Checked ${label}` };
}

export type Expiry = {
  /** Whole days left: 0 on the last day, negative once it has ended. */
  days: number;
  text: string;
  /** True in the last week, so the page can make it stand out. */
  urgent: boolean;
  ended: boolean;
};

/** "Ends in 12 days", "Ends tomorrow", "Ends today", or "Ended 3 days ago". Null when the offer has no end date. */
export function expiryStatus(iso: string | null | undefined, now: Date = new Date()): Expiry | null {
  const d = dayNumber(iso);
  if (d === null) return null;
  const days = Math.round((d - today(now)) / DAY_MS);
  if (days < 0) {
    const ago = -days;
    return { days, text: `Ended ${ago} ${ago === 1 ? "day" : "days"} ago`, urgent: false, ended: true };
  }
  if (days === 0) return { days, text: "Ends today", urgent: true, ended: false };
  if (days === 1) return { days, text: "Ends tomorrow", urgent: true, ended: false };
  return { days, text: `Ends in ${days} days`, urgent: days <= 7, ended: false };
}
