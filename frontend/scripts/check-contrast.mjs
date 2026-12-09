// Checks that the site's text colours are readable on the backgrounds they are used on (WCAG AA: 4.5:1).
//   npm run check:contrast
// Colours are read from src/app/globals.css, so changing a token there is checked automatically.
// To cover a new pairing, add a line to PAIRS below.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "src/app/globals.css"), "utf8");
const tokens = {};
for (const m of css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)) tokens[m[1]] = m[2];
tokens.white ??= "#ffffff"; // --color-white in globals.css is the site's off-white; fall back to pure white only if it is removed

// TradingView widgets need the hex written in code (config/surface.ts); it must equal the --color-white token.
const surface = readFileSync(join(root, "src/config/surface.ts"), "utf8").match(/OFF_WHITE\s*=\s*"(#[0-9a-fA-F]{6})"/);
if (!surface || surface[1].toLowerCase() !== tokens.white.toLowerCase()) {
  console.error(`FAIL: OFF_WHITE in src/config/surface.ts (${surface ? surface[1] : "missing"}) must equal --color-white in globals.css (${tokens.white}).`);
  process.exit(1);
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const [r, g, b] = hex(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// "emerald" -> token, "#abc123" -> hex, "white/70@forest" -> white at 70% opacity drawn over forest
function resolve(spec) {
  const m = spec.match(/^([#a-z0-9-]+)\/(\d+)@([#a-z0-9-]+)$/i);
  if (m) {
    const fg = hex(resolve(m[1])), bg = hex(resolve(m[3])), a = Number(m[2]) / 100;
    return toHex(fg.map((v, i) => a * v + (1 - a) * bg[i]));
  }
  const h = spec.startsWith("#") ? spec : tokens[spec];
  if (!h) throw new Error(`Unknown colour "${spec}". Is it defined in globals.css?`);
  return h;
}

// [what it is, text colour, background, minimum ratio]
const PAIRS = [
  // light surfaces
  ["body text on white", "ink", "white", 4.5],
  ["body text on sage", "ink", "sage", 4.5],
  ["grey text on white", "muted", "white", 4.5],
  ["grey text on sage", "muted", "sage", 4.5],
  ["grey text on sage-deep", "muted", "sage-deep", 4.5],
  ["link green on white", "emerald-dark", "white", 4.5],
  ["link green on sage", "emerald-dark", "sage", 4.5],
  ["link green on a green tint (10%)", "emerald-dark", "emerald/10@white", 4.5],
  ["link green on a green tint (15%)", "emerald-dark", "emerald/15@white", 4.5],
  ["gain (up) on white", "up", "white", 4.5],
  ["gain (up) on sage", "up", "sage", 4.5],
  ["loss (down) on white", "down", "white", 4.5],
  ["loss (down) on sage", "down", "sage", 4.5],
  ["loss (down) on its red tint", "down", "down/5@white", 4.5],
  // buttons
  ["button text (forest on emerald)", "forest", "emerald", 4.5],
  ["button hover (white on dark green)", "white", "emerald-dark", 4.5],
  ["dark button (white on forest)", "white", "forest", 4.5],
  // dark surfaces
  ["white text on forest", "white", "forest", 4.5],
  ["white 85% on forest", "white/85@forest", "forest", 4.5],
  ["white 80% on forest", "white/80@forest", "forest", 4.5],
  ["white 75% on forest", "white/75@forest", "forest", 4.5],
  ["white 70% on forest", "white/70@forest", "forest", 4.5],
  ["white 65% on forest", "white/65@forest", "forest", 4.5],
  ["white 60% on forest", "white/60@forest", "forest", 4.5],
  ["emerald on forest", "emerald", "forest", 4.5],
  ["gold on forest", "gold", "forest", 4.5],
  ["gain on forest (ticker)", "emerald", "forest-soft", 4.5],
  ["loss on forest (ticker)", "#ff7b7b", "forest", 4.5],
  ["white on forest-soft", "white", "forest-soft", 4.5],
  // dark market pages
  ["market text on panel", "mkt-text", "mkt-panel", 4.5],
  ["market text on page", "mkt-text", "mkt", 4.5],
  ["market text on header strip", "mkt-text", "mkt-head", 4.5],
  ["market grey on panel", "mkt-muted", "mkt-panel", 4.5],
  ["market grey on page", "mkt-muted", "mkt", 4.5],
  ["market grey on header strip", "mkt-muted", "mkt-head", 4.5],
  ["market gain on panel", "mkt-up", "mkt-panel", 4.5],
  ["market gain on header strip", "mkt-up", "mkt-head", 4.5],
  ["market loss on panel", "mkt-down", "mkt-panel", 4.5],
  ["market loss on header strip", "mkt-down", "mkt-head", 4.5],
  ["market gain on its bar tint (14%)", "mkt-up", "mkt-up/14@mkt-panel", 4.5],
  ["market loss on its bar tint (14%)", "mkt-down", "mkt-down/14@mkt-panel", 4.5],
  ["market link green on panel", "emerald", "mkt-panel", 4.5],
  ["market text on gain pill (18%)", "mkt-up", "mkt-up/18@mkt-panel", 4.5],
  ["market text on loss pill (18%)", "mkt-down", "mkt-down/18@mkt-panel", 4.5],
];

// Stand-in broker logos: dark letters on a soft colour
const logo = readFileSync(join(root, "src/lib/broker-logo-style.ts"), "utf8");
for (const m of logo.matchAll(/\{\s*bg:\s*"(#[0-9a-f]{6})",\s*fg:\s*"(#[0-9a-f]{6})"\s*\}(?:,\s*\/\/\s*(\w+))?/gi)) {
  PAIRS.push([`broker logo letters (${m[3] ?? m[1]})`, m[2], m[1], 4.5]);
}

let failed = 0;
for (const [label, fg, bg, min] of PAIRS) {
  const r = ratio(resolve(fg), resolve(bg));
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"}  ${r.toFixed(2).padStart(5)}:1  (needs ${min})  ${label}`);
}
console.log(failed ? `\n${failed} pair(s) are too faint to read comfortably. Darken the text colour in globals.css.` : `\nAll ${PAIRS.length} colour pairs reach 4.5:1.`);
process.exit(failed ? 1 : 0);
