import type { ReactNode } from "react";

/**
 * Drawing kit for the academy pictures. Every picture is plain SVG, so it stays sharp on any screen, weighs a few
 * hundred bytes and never needs an image file. Colours are the site's own (forest panel, emerald, soft gold).
 * Type sizes are large on purpose: a 1280-wide drawing is shown about 350px wide on a phone.
 */
export const C = {
  bg: "#0f1f19",
  panel: "#142a21",
  edge: "#2f5243",
  text: "#e7f0ec",
  muted: "#9fb2aa",
  emerald: "#26c48c",
  up: "#34d399",
  down: "#ff7b7b",
  gold: "#e6b84a",
  ink: "#0b1511",
} as const;

const f = (n: number) => n.toFixed(1);

type FrameProps = { w?: number; h?: number; alt: string; decorative?: boolean; children: ReactNode };

/** The canvas. `decorative` hides it from screen readers when the text next to it already says everything. */
export function Frame({ w = 1280, h = 720, alt, decorative, children }: FrameProps) {
  const lines = [0.25, 0.5, 0.75].map((k) => h * k);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="block h-full w-full"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : alt}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      <rect width={w} height={h} fill={C.bg} />
      {lines.map((y) => (
        <line key={y} x1={0} x2={w} y1={y} y2={y} stroke="#ffffff" strokeOpacity={0.04} strokeWidth={2} />
      ))}
      {children}
    </svg>
  );
}

type TProps = { x: number; y: number; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number; children: ReactNode };

export function T({ x, y, size = 40, fill = C.text, anchor = "start", weight = 700, children }: TProps) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight}>
      {children}
    </text>
  );
}

type CardProps = { x: number; y: number; w: number; h: number; stroke?: string; fill?: string; rx?: number; sw?: number };

export function Card({ x, y, w, h, stroke = C.edge, fill = C.panel, rx = 28, sw = 3 }: CardProps) {
  return <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={stroke} strokeWidth={sw} />;
}

type ArrowProps = { x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; head?: number };

/** A line with a solid arrowhead whose tip lands exactly on (x2, y2). */
export function Arrow({ x1, y1, x2, y2, color = C.muted, width = 7, head = 26 }: ArrowProps) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - Math.cos(a) * head;
  const by = y2 - Math.sin(a) * head;
  const px = Math.cos(a + Math.PI / 2) * head * 0.55;
  const py = Math.sin(a + Math.PI / 2) * head * 0.55;
  return (
    <g>
      <line x1={f(x1)} y1={f(y1)} x2={f(bx)} y2={f(by)} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${f(x2)},${f(y2)} ${f(bx + px)},${f(by + py)} ${f(bx - px)},${f(by - py)}`} fill={color} />
    </g>
  );
}

/** A tick (s = size in drawing units, drawn from its top-left corner). */
export function Check({ x, y, s = 36, color = C.up }: { x: number; y: number; s?: number; color?: string }) {
  return <polyline points={`${f(x)},${f(y + s * 0.55)} ${f(x + s * 0.38)},${f(y + s * 0.92)} ${f(x + s)},${f(y + s * 0.1)}`} fill="none" stroke={color} strokeWidth={s * 0.2} strokeLinecap="round" strokeLinejoin="round" />;
}

export function Cross({ x, y, s = 36, color = C.down }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g stroke={color} strokeWidth={s * 0.2} strokeLinecap="round">
      <line x1={f(x + s * 0.1)} y1={f(y + s * 0.1)} x2={f(x + s * 0.9)} y2={f(y + s * 0.9)} />
      <line x1={f(x + s * 0.9)} y1={f(y + s * 0.1)} x2={f(x + s * 0.1)} y2={f(y + s * 0.9)} />
    </g>
  );
}

/** A pie slice from angle a1 to a2 (degrees, 0 = right, clockwise). */
export function Slice({ cx, cy, r, a1, a2, fill, stroke = C.bg }: { cx: number; cy: number; r: number; a1: number; a2: number; fill: string; stroke?: string }) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)] as const;
  const [x1, y1] = p(a1);
  const [x2, y2] = p(a2);
  const large = a2 - a1 > 180 ? 1 : 0;
  return <path d={`M${f(cx)} ${f(cy)} L${f(x1)} ${f(y1)} A${r} ${r} 0 ${large} 1 ${f(x2)} ${f(y2)} Z`} fill={fill} stroke={stroke} strokeWidth={5} strokeLinejoin="round" />;
}

/** open, high, low, close */
export type OHLC = readonly [number, number, number, number];

/**
 * A made-up price series. It uses a fixed seed and plain integer maths, so the server and the browser always draw
 * exactly the same candles (anything random would cause a hydration mismatch).
 */
export function series(n: number, seed: number, start = 50, drift = 0.3, vol = 2.2): OHLC[] {
  let s = seed >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out: OHLC[] = [];
  let prev = start;
  for (let i = 0; i < n; i++) {
    const o = prev;
    const c = o + drift + (rnd() - 0.5) * vol * 2;
    const h = Math.max(o, c) + rnd() * vol * 0.8;
    const l = Math.min(o, c) - rnd() * vol * 0.8;
    out.push([o, h, l, c]);
    prev = c;
  }
  return out;
}

/** Joins every k candles into one, the way a longer timeframe does. */
export function aggregate(data: readonly OHLC[], k: number): OHLC[] {
  const out: OHLC[] = [];
  for (let i = 0; i + k <= data.length; i += k) {
    const part = data.slice(i, i + k);
    out.push([part[0][0], Math.max(...part.map((d) => d[1])), Math.min(...part.map((d) => d[2])), part[part.length - 1][3]]);
  }
  return out;
}

type CandlesProps = {
  data: readonly OHLC[];
  x: number;
  y: number;
  w: number;
  h: number;
  /** Fraction of each slot the body fills. */
  fill?: number;
  /** Price range to map onto the height; defaults to the data's own range. */
  min?: number;
  max?: number;
  maxBody?: number;
  wick?: number;
  highlight?: number;
};

/** A row of candles inside the box (x, y, w, h). */
export function Candles({ data, x, y, w, h, fill = 0.62, min, max, maxBody = 46, wick = 4, highlight }: CandlesProps) {
  const lo = min ?? Math.min(...data.map((d) => d[2]));
  const hi = max ?? Math.max(...data.map((d) => d[1]));
  const yOf = (p: number) => y + h - ((p - lo) / (hi - lo)) * h;
  const slot = w / data.length;
  const bw = Math.min(slot * fill, maxBody);
  return (
    <g>
      {data.map(([o, hh, l, c], i) => {
        const cx = x + slot * (i + 0.5);
        const up = c >= o;
        const col = i === highlight ? C.gold : up ? C.up : C.down;
        const top = yOf(Math.max(o, c));
        const bot = yOf(Math.min(o, c));
        return (
          <g key={i}>
            <line x1={f(cx)} x2={f(cx)} y1={f(yOf(hh))} y2={f(yOf(l))} stroke={col} strokeWidth={wick} strokeLinecap="round" />
            <rect x={f(cx - bw / 2)} y={f(top)} width={f(bw)} height={f(Math.max(bot - top, 3))} rx={3} fill={col} />
          </g>
        );
      })}
    </g>
  );
}
