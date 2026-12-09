/** "5m ago" / "3h ago" / "2d ago". Pass `nowMs` explicitly (see <TimeAgo>) so the result is never
 *  computed from the clock during a server render: cached HTML would be stale and hydration would mismatch. */
export function timeAgo(unixSeconds: number, nowMs: number = Date.now()): string {
  const diffMinutes = Math.max(0, Math.floor((nowMs / 1000 - unixSeconds) / 60));
  if (diffMinutes < 60) return `${diffMinutes || 1}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Oct 2, 14:05 UTC". Built from UTC getters (no Intl / locale / local time zone) so the server and
 *  every browser produce the identical string. */
export function formatUtc(unixSeconds: number): string {
  const d = new Date(unixSeconds * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}
