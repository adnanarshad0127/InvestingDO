import { Arrow, C, Candles, Card, Frame, T, aggregate, series, type OHLC } from "./primitives";
import type { ArtProps } from "./art-m1";

/** Ten made-up candles used to compare a line with candlesticks. */
const TEN: OHLC[] = [
  [40, 46, 38, 44],
  [44, 52, 43, 50],
  [50, 51, 45, 47],
  [47, 58, 46, 56],
  [56, 62, 55, 60],
  [60, 61, 53, 55],
  [55, 65, 54, 63],
  [63, 66, 59, 61],
  [61, 71, 60, 69],
  [69, 70, 63, 66],
];

export function M3LineVsCandle({ alt, decorative }: ArtProps) {
  const px = 40;
  const qx = 670;
  const top = 130;
  const hgt = 370;
  const w = 490;
  const slot = w / TEN.length;
  const yOf = (p: number) => top + hgt - ((p - 36) / 38) * hgt;
  const pts = TEN.map((d, i) => `${(px + 40 + slot * (i + 0.5)).toFixed(1)},${yOf(d[3]).toFixed(1)}`).join(" ");
  return (
    <Frame alt={alt} decorative={decorative}>
      <Card x={px} y={90} w={570} h={450} />
      {TEN.map((d, i) => {
        const x = px + 40 + slot * (i + 0.5);
        return <line key={i} x1={x.toFixed(1)} x2={x.toFixed(1)} y1={yOf(d[1]).toFixed(1)} y2={yOf(d[2]).toFixed(1)} stroke={C.muted} strokeOpacity={0.35} strokeWidth={4} strokeDasharray="6 8" />;
      })}
      <polyline points={pts} fill="none" stroke={C.emerald} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      {TEN.map((d, i) => (
        <circle key={i} cx={(px + 40 + slot * (i + 0.5)).toFixed(1)} cy={yOf(d[3]).toFixed(1)} r={9} fill={C.bg} stroke={C.emerald} strokeWidth={5} />
      ))}
      <T x={325} y={618} size={36} anchor="middle" weight={800}>Line: closing prices only</T>

      <Card x={qx - 40} y={90} w={570} h={450} />
      <Candles data={TEN} x={qx} y={top} w={w} h={hgt} min={36} max={74} maxBody={28} />
      <T x={955} y={618} size={34} anchor="middle" weight={800}>Candles: open, high, low, close</T>
    </Frame>
  );
}

function Leader({ y, x1, x2 }: { y: number; x1: number; x2: number }) {
  return <line x1={x1} x2={x2} y1={y} y2={y} stroke={C.muted} strokeWidth={3} strokeDasharray="8 8" />;
}

/** One up candle and one down candle with their four prices named. */
export function M3Anatomy({ alt, decorative }: ArtProps) {
  const high = 130;
  const upper = 220;
  const lower = 470;
  const low = 590;
  return (
    <Frame alt={alt} decorative={decorative}>
      {/* up candle: close at the top of the body */}
      <line x1={330} x2={330} y1={high} y2={low} stroke={C.up} strokeWidth={10} strokeLinecap="round" />
      <rect x={255} y={upper} width={150} height={lower - upper} rx={10} fill={C.up} />
      <T x={330} y={upper + (lower - upper) / 2 + 12} size={36} fill={C.ink} anchor="middle" weight={800}>body</T>
      <Leader y={high} x1={226} x2={318} />
      <Leader y={upper} x1={226} x2={255} />
      <Leader y={lower} x1={226} x2={255} />
      <Leader y={low} x1={226} x2={318} />
      <T x={206} y={high + 14} size={40} anchor="end">High</T>
      <T x={206} y={upper + 14} size={40} anchor="end">Close</T>
      <T x={206} y={lower + 14} size={40} anchor="end">Open</T>
      <T x={206} y={low + 14} size={40} anchor="end">Low</T>

      {/* down candle: open at the top of the body */}
      <line x1={950} x2={950} y1={high} y2={low} stroke={C.down} strokeWidth={10} strokeLinecap="round" />
      <rect x={875} y={upper} width={150} height={lower - upper} rx={10} fill={C.down} />
      <T x={950} y={upper + (lower - upper) / 2 + 12} size={36} fill={C.ink} anchor="middle" weight={800}>body</T>
      <Leader y={high} x1={962} x2={1054} />
      <Leader y={upper} x1={1025} x2={1054} />
      <Leader y={lower} x1={1025} x2={1054} />
      <Leader y={low} x1={962} x2={1054} />
      <T x={1074} y={high + 14} size={40}>High</T>
      <T x={1074} y={upper + 14} size={40}>Open</T>
      <T x={1074} y={lower + 14} size={40}>Close</T>
      <T x={1074} y={low + 14} size={40}>Low</T>

      <T x={330} y={680} size={38} fill={C.up} anchor="middle" weight={800}>UP: close above open</T>
      <T x={950} y={680} size={38} fill={C.down} anchor="middle" weight={800}>DOWN: close below open</T>
    </Frame>
  );
}

const BASE = series(48, 7, 50, 0.35, 2.4);

/** The same 48 candles drawn as 48, then 8, then 4 candles. */
export function M3Timeframes({ alt, decorative }: ArtProps) {
  const panels = [
    { x: 40, data: BASE, name: "5 min", note: "noisy" },
    { x: 460, data: aggregate(BASE, 6), name: "1 hour", note: "clearer" },
    { x: 880, data: aggregate(BASE, 12), name: "1 day", note: "the big picture" },
  ];
  return (
    <Frame alt={alt} decorative={decorative}>
      {panels.map((p) => (
        <g key={p.name}>
          <Card x={p.x} y={90} w={360} h={440} />
          <Candles data={p.data} x={p.x + 24} y={130} w={312} h={360} maxBody={40} wick={p.data.length > 20 ? 3 : 6} fill={p.data.length > 20 ? 0.6 : 0.5} />
          <T x={p.x + 180} y={604} size={46} anchor="middle" weight={800}>{p.name}</T>
          <T x={p.x + 180} y={656} size={34} fill={C.muted} anchor="middle" weight={600}>{p.note}</T>
        </g>
      ))}
    </Frame>
  );
}

const VOL_PRICES: OHLC[] = [
  ...series(9, 3, 50, 0.2, 1.5),
  [53, 66, 52, 65],
  [65, 68, 62, 64],
  [64, 67, 61, 66],
  [66, 69, 63, 64],
];
const VOLUME = [30, 26, 34, 28, 32, 24, 30, 36, 29, 120, 48, 40, 34];

/** Candles on top, volume bars beneath, one big move with a big bar. */
export function M3Volume({ alt, decorative }: ArtProps) {
  const x0 = 80;
  const w = 1120;
  const n = VOL_PRICES.length;
  const slot = w / n;
  const base = 650;
  const hit = 9;
  const cx = x0 + slot * (hit + 0.5);
  return (
    <Frame alt={alt} decorative={decorative}>
      <line x1={cx.toFixed(1)} x2={cx.toFixed(1)} y1={90} y2={base} stroke={C.gold} strokeWidth={4} strokeDasharray="10 12" />
      <Candles data={VOL_PRICES} x={x0} y={110} w={w} h={330} highlight={hit} maxBody={44} />
      <line x1={x0} x2={x0 + w} y1={base + 2} y2={base + 2} stroke={C.edge} strokeWidth={4} />
      <T x={x0} y={512} size={34} fill={C.muted} weight={700}>Volume</T>
      {VOLUME.map((v, i) => {
        const h = v * 1.15;
        const up = VOL_PRICES[i][3] >= VOL_PRICES[i][0];
        const bw = slot * 0.62;
        return <rect key={i} x={(x0 + slot * (i + 0.5) - bw / 2).toFixed(1)} y={(base - h).toFixed(1)} width={bw.toFixed(1)} height={h.toFixed(1)} rx={4} fill={i === hit ? C.gold : up ? C.up : C.down} fillOpacity={i === hit ? 1 : 0.55} />;
      })}
      <T x={cx - 130} y={190} size={40} fill={C.gold} anchor="end" weight={800}>big move</T>
      <Arrow x1={cx - 112} y1={176} x2={cx - 34} y2={218} color={C.gold} width={5} head={20} />
      <T x={cx + 44} y={540} size={40} fill={C.gold} weight={800}>heavy volume</T>
    </Frame>
  );
}

/** Module cover: candles over volume, no words. */
export function M3Cover({ alt, decorative }: ArtProps) {
  const data = series(12, 11, 50, 1.4, 2.6);
  const vol = [40, 62, 34, 70, 48, 88, 52, 66, 94, 58, 76, 100];
  const x0 = 100;
  const w = 1000;
  const slot = w / data.length;
  return (
    <Frame w={1200} h={800} alt={alt} decorative={decorative}>
      <Candles data={data} x={x0} y={110} w={w} h={400} maxBody={50} wick={5} />
      {vol.map((v, i) => {
        const up = data[i][3] >= data[i][0];
        const bw = slot * 0.6;
        return <rect key={i} x={(x0 + slot * (i + 0.5) - bw / 2).toFixed(1)} y={(700 - v * 1.4).toFixed(1)} width={bw.toFixed(1)} height={(v * 1.4).toFixed(1)} rx={5} fill={up ? C.up : C.down} fillOpacity={0.55} />;
      })}
    </Frame>
  );
}
