/**
 * Stand-in logo for a broker that has no uploaded logo yet: a two-letter monogram on a soft colour.
 * Pure functions, so the result is the same on the server and in the browser (no hydration mismatch).
 */

// Words that say what the company does, not who it is. "BlackBull Markets" and "Blueberry Markets"
// would otherwise both start with the letters of "Markets".
const GENERIC = new Set([
  "markets", "market", "group", "securities", "capital", "trading", "financial", "global",
  "brokers", "broker", "limited", "ltd", "international", "holdings",
]);

/** Two letters that identify the broker: ACY Securities -> AC, AvaTrade -> AT, BlackBull Markets -> BB. */
export function brokerMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const kept = words.filter((w) => !GENERIC.has(w.toLowerCase()));
  const core = (kept.length ? kept : words)[0] ?? "";
  if (!core) return "?";
  const letters = core.replace(/[^A-Za-z0-9]/g, "");
  if (!letters) return "?";
  // An acronym such as ACY, XM, FXTM or MH keeps its first two letters.
  if (letters === letters.toUpperCase()) return letters.slice(0, 2);
  // A joined name such as BlackBull, AvaTrade or PrimeXBT uses the capital of each part.
  const parts = letters.match(/[A-Z][a-z0-9]*|[a-z0-9]+|[A-Z]+(?![a-z])/g) ?? [];
  if (parts.length >= 2) return ((parts[0] ?? "").charAt(0) + (parts[1] ?? "").charAt(0)).toUpperCase();
  return letters.slice(0, 2).toUpperCase();
}

/** Soft background and dark text pairs. Every pair reaches 4.5:1 (checked by scripts/check-contrast.mjs). */
export const LOGO_TONES = [
  { bg: "#dff5ec", fg: "#0f5c43" }, // green
  { bg: "#e0ecfb", fg: "#1b4a8a" }, // blue
  { bg: "#ece5fa", fg: "#4b2c93" }, // violet
  { bg: "#fbeccb", fg: "#7a4a00" }, // amber
  { bg: "#fbe1e5", fg: "#8f1f35" }, // rose
  { bg: "#d9f1f1", fg: "#0b5555" }, // teal
  { bg: "#e5e9ee", fg: "#2f3b4a" }, // slate
  { bg: "#fde4d3", fg: "#8a3a0b" }, // orange
  { bg: "#ecf3cf", fg: "#4a5c0a" }, // lime
  { bg: "#e3e6fb", fg: "#2d3a8c" }, // indigo
  { bg: "#fadfee", fg: "#8c1d5e" }, // pink
  { bg: "#dcf0fa", fg: "#0c5373" }, // sky
] as const;

/**
 * The same broker always gets the same colour. Every listed broker has a logo file today, so the badge is only a stand-in
 * for a broker you add later. The seed was chosen so that PrimeXBT, Vida Markets, BisMarkets, Xellion and GTC FX (the five
 * that had no logo file on 2 Nov 2026) all differ, and 11 of the 16 listed brokers have their own colour.
 * Re-check with a quick script if you add many more brokers without logos.
 */
export function brokerTone(key: string): (typeof LOGO_TONES)[number] {
  let h = 2;
  for (let i = 0; i < key.length; i++) h = (Math.imul(h, 31) + key.charCodeAt(i)) >>> 0;
  return LOGO_TONES[(h >>> 7) % LOGO_TONES.length];
}
