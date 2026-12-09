// Checks the academy slide content against the writing rules, so a long or risky slide cannot slip in.
// Run with: npm run check:academy
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "src", "content", "academy", "modules");

// Compile the TypeScript data files to plain JavaScript in a temp folder, then load them.
const out = mkdtempSync(join(tmpdir(), "academy-check-"));
mkdirSync(out, { recursive: true });
for (const f of readdirSync(src).filter((n) => n.endsWith(".ts"))) {
  const js = ts.transpileModule(readFileSync(join(src, f), "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  writeFileSync(join(out, f.replace(/\.ts$/, ".js")), js.replace(/from "(\.\/[^"]+)"/g, 'from "$1.js"'));
}
const { MODULES, ROADMAP, PHASES, PASS_MARK } = await import(pathToFileURL(join(out, "index.js")).href);

const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;

// Names of brokers must not appear inside lessons. Broker pages are the place for them.
const BROKERS = /\b(eToro|Plus500|Exness|Pepperstone|FXCM|OANDA|Saxo|Admirals|Tickmill|AvaTrade|Interactive Brokers|MH Markets|MultiBank|Capital\.com|Trading 212|Robinhood|XM|IG)\b/;
const HYPE = /(guaranteed (profit|return)s?|risk[- ]free|easy money|get rich|make money fast|can'?t lose|sure thing|passive income)/i;
const RISKY = /\b(leverage|CFDs?|margin)\b/i;

if (ROADMAP.length !== 12) bad("roadmap", `expected 12 modules, found ${ROADMAP.length}`);
if (PHASES.length !== 3) bad("phases", `expected 3 phases, found ${PHASES.length}`);
if (PASS_MARK !== 2) bad("pass mark", "the tracker copy says two of three");
ROADMAP.forEach((r, i) => {
  if (r.number !== i + 1 || r.id !== `m${i + 1}`) bad(`roadmap[${i}]`, "id and number must run m1..m12 in order");
});

const seen = new Set();
for (const m of MODULES) {
  const mw = `module ${m.id}`;
  if (!ROADMAP.some((r) => r.id === m.id)) bad(mw, "is not in the roadmap");
  if (m.slides.length < 5 || m.slides.length > 7) bad(mw, `has ${m.slides.length} slides, wanted 5 to 7`);
  if (m.checkpoint.length !== 3) bad(mw, `checkpoint has ${m.checkpoint.length} questions, wanted 3`);
  if (m.cover.alt.length > 125) bad(mw, "cover alt is over 125 characters");
  if (!m.goal.trim().endsWith(".")) bad(mw, "goal should be a sentence ending in a full stop");

  m.checkpoint.forEach((q, i) => {
    const w = `${mw} question ${i + 1}`;
    if (q.options.length !== 4) bad(w, `has ${q.options.length} options, wanted 4`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) bad(w, "answer index is out of range");
    if (new Set(q.options).size !== q.options.length) bad(w, "has duplicate options");
    if (!q.explanation.trim()) bad(w, "has no explanation");
  });
  const answers = m.checkpoint.map((q) => q.answer);
  if (new Set(answers).size === 1) bad(mw, "every correct answer sits in the same position");

  for (const s of m.slides) {
    const w = `${mw} ${s.id}`;
    if (seen.has(s.id)) bad(w, "duplicate slide id");
    seen.add(s.id);
    if (words(s.title) > 7) bad(w, `title is ${words(s.title)} words (max 7)`);
    if (words(s.anchor) > 20) bad(w, `anchor is ${words(s.anchor)} words (max 20)`);
    if (s.points.length < 3 || s.points.length > 4) bad(w, `has ${s.points.length} points, wanted 3 or 4`);
    s.points.forEach((p, i) => {
      if (words(p) > 12) bad(w, `point ${i + 1} is ${words(p)} words (max 12): "${p}"`);
    });
    if (words(s.nudge) > 15) bad(w, `nudge is ${words(s.nudge)} words (max 15)`);
    if (s.nudgeHref && !s.nudgeHref.startsWith("/")) bad(w, "nudgeHref must be a path on this site");
    if (s.image && s.image.alt.length > 125) bad(w, `alt is ${s.image.alt.length} characters (max 125)`);
    if (!s.image && !s.widget) bad(w, "has neither an image nor a widget");
    if (s.widget && !s.widget.hint.trim()) bad(w, "widget has no hint");

    const text = [s.title, s.anchor, ...s.points, s.nudge, s.verify ?? ""].join(" ");
    if (BROKERS.test(text)) bad(w, `names a broker: ${text.match(BROKERS)[0]}`);
    if (HYPE.test(text)) bad(w, `hype wording: ${text.match(HYPE)[0]}`);
    if (RISKY.test(text) && !s.points.some((p) => p.startsWith("Risk:"))) bad(w, 'mentions leverage, CFDs or margin but has no "Risk:" point');
  }
}

if (problems.length) {
  console.error(`Academy content: ${problems.length} problem(s)\n` + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
const slideCount = MODULES.reduce((n, m) => n + m.slides.length, 0);
console.log(`Academy content OK: ${MODULES.length} modules written, ${slideCount} slides, ${MODULES.length * 3} checkpoint questions, ${ROADMAP.length - MODULES.length} modules still to write.`);
