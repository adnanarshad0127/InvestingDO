import type { ReactNode } from "react";
import { Arrow, C, Card, Check, Cross, Frame, Slice, T } from "./primitives";
import type { ArtProps } from "./art-m1";

const CHIP_COLORS = [C.emerald, C.gold, C.text, C.up, C.muted, C.emerald, C.gold, C.up, C.text];

/** A pie of eight slices with one picked out. */
function Pie({ cx, cy, r, pick = 0 }: { cx: number; cy: number; r: number; pick?: number }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <Slice key={i} cx={cx} cy={cy} r={r} a1={i * 45} a2={(i + 1) * 45} fill={i === pick ? C.emerald : "#24463a"} />
      ))}
    </g>
  );
}

/** A grid of small holdings. */
function Chips({ x, y, cols, rows, size, gap }: { x: number; y: number; cols: number; rows: number; size: number; gap: number }) {
  const items: ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      items.push(<rect key={k} x={x + c * (size + gap)} y={y + r * (size + gap)} width={size} height={size} rx={size * 0.22} fill={CHIP_COLORS[k % CHIP_COLORS.length]} />);
    }
  }
  return <g>{items}</g>;
}

function Coin({ cx, cy, r, fill, glyph, size }: { cx: number; cy: number; r: number; fill: string; glyph: string; size: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <circle cx={cx} cy={cy} r={r - 12} fill="none" stroke={C.ink} strokeOpacity={0.35} strokeWidth={5} />
      <T x={cx} y={cy + size * 0.35} size={size} fill={C.ink} anchor="middle" weight={800}>{glyph}</T>
    </g>
  );
}

/** Stock, ETF and currency pair as three cards. */
export function M2Three({ alt, decorative }: ArtProps) {
  return (
    <Frame alt={alt} decorative={decorative}>
      <Card x={50} y={100} w={360} h={500} />
      <Pie cx={230} cy={270} r={112} />
      <T x={230} y={470} size={54} anchor="middle" weight={800}>STOCK</T>
      <T x={230} y={528} size={38} fill={C.muted} anchor="middle" weight={600}>1 company</T>

      <Card x={460} y={100} w={360} h={500} />
      <rect x={516} y={160} width={248} height={248} rx={30} fill="none" stroke={C.emerald} strokeWidth={6} />
      <Chips x={546} y={190} cols={3} rows={3} size={56} gap={14} />
      <T x={640} y={470} size={54} anchor="middle" weight={800}>ETF</T>
      <T x={640} y={528} size={38} fill={C.muted} anchor="middle" weight={600}>many assets</T>

      <Card x={870} y={100} w={360} h={500} />
      <Coin cx={975} cy={250} r={64} fill={C.gold} glyph="€" size={78} />
      <Coin cx={1125} cy={250} r={64} fill={C.emerald} glyph="$" size={78} />
      <Arrow x1={990} y1={354} x2={1110} y2={354} color={C.text} width={6} head={22} />
      <Arrow x1={1110} y1={398} x2={990} y2={398} color={C.text} width={6} head={22} />
      <T x={1050} y={470} size={54} anchor="middle" weight={800}>FOREX</T>
      <T x={1050} y={528} size={38} fill={C.muted} anchor="middle" weight={600}>2 currencies</T>
    </Frame>
  );
}

/** A company as a pie; one share is one slice. */
export function M2Stock({ alt, decorative }: ArtProps) {
  return (
    <Frame alt={alt} decorative={decorative}>
      <Pie cx={400} cy={350} r={230} />
      <T x={400} y={660} size={42} fill={C.muted} anchor="middle" weight={700}>The company</T>
      <Arrow x1={640} y1={440} x2={790} y2={440} color={C.emerald} />
      <Card x={800} y={250} w={400} h={240} stroke={C.emerald} />
      <T x={1000} y={355} size={68} fill={C.emerald} anchor="middle" weight={800}>1 SHARE</T>
      <T x={1000} y={425} size={32} fill={C.muted} anchor="middle" weight={600}>a slice of the company</T>
    </Frame>
  );
}

/** Many holdings in, one ticker out. */
export function M2Etf({ alt, decorative }: ArtProps) {
  return (
    <Frame alt={alt} decorative={decorative}>
      <Chips x={90} y={180} cols={3} rows={4} size={64} gap={16} />
      <T x={202} y={570} size={38} fill={C.muted} anchor="middle" weight={700}>Many holdings</T>
      <Arrow x1={340} y1={342} x2={470} y2={342} color={C.muted} />
      <rect x={480} y={232} width={300} height={220} rx={34} fill={C.panel} stroke={C.emerald} strokeWidth={7} />
      <T x={630} y={354} size={84} fill={C.emerald} anchor="middle" weight={800}>ETF</T>
      <T x={630} y={414} size={38} fill={C.muted} anchor="middle" weight={600}>one ticker</T>
      <Arrow x1={790} y1={342} x2={900} y2={342} color={C.muted} />
      <Card x={910} y={180} w={310} h={320} />
      <polyline points="945,440 995,396 1045,414 1095,340 1145,362 1190,260" fill="none" stroke={C.up} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <T x={1065} y={570} size={36} fill={C.muted} anchor="middle" weight={700}>Trades like a stock</T>
    </Frame>
  );
}

/** EUR/USD: the euro, priced in dollars. */
export function M2Pair({ alt, decorative }: ArtProps) {
  return (
    <Frame alt={alt} decorative={decorative}>
      <Coin cx={250} cy={320} r={150} fill={C.gold} glyph="€" size={190} />
      <Coin cx={1030} cy={320} r={150} fill={C.emerald} glyph="$" size={190} />
      <Card x={450} y={220} w={380} h={200} />
      <T x={640} y={298} size={52} anchor="middle" weight={800}>EUR/USD</T>
      <T x={640} y={392} size={84} fill={C.emerald} anchor="middle" weight={800}>1.1000</T>
      <T x={250} y={558} size={56} fill={C.up} anchor="middle" weight={800}>BUY</T>
      <T x={250} y={612} size={36} fill={C.muted} anchor="middle" weight={600}>1 euro</T>
      <T x={1030} y={558} size={56} fill={C.down} anchor="middle" weight={800}>SELL</T>
      <T x={1030} y={612} size={36} fill={C.muted} anchor="middle" weight={600}>pay 1.1000 dollars</T>
    </Frame>
  );
}

function Chip({ x, y, w, label, yes, tone }: { x: number; y: number; w: number; label: string; yes: boolean; tone: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={84} rx={18} fill={C.bg} stroke={C.edge} strokeWidth={3} />
      {yes ? <Check x={x + 26} y={y + 24} s={38} color={tone} /> : <Cross x={x + 26} y={y + 24} s={38} />}
      <T x={x + 86} y={y + 55} size={34} fill={yes ? C.text : C.muted} weight={700}>{label}</T>
    </g>
  );
}

/** What owning a share gives you, and what a CFD gives you instead. */
export function M2Cfd({ alt, decorative }: ArtProps) {
  return (
    <Frame alt={alt} decorative={decorative}>
      <Card x={60} y={90} w={1160} h={240} />
      <T x={100} y={162} size={46} fill={C.emerald} weight={800}>OWN THE SHARE</T>
      <Chip x={100} y={210} w={350} label="Owns the asset" yes tone={C.up} />
      <Chip x={475} y={210} w={330} label="Voting rights" yes tone={C.up} />
      <Chip x={830} y={210} w={360} label="Price change" yes tone={C.up} />
      <Card x={60} y={370} w={1160} h={240} stroke={C.gold} />
      <T x={100} y={442} size={46} fill={C.gold} weight={800}>TRADE A CFD</T>
      <Chip x={100} y={490} w={350} label="Owns the asset" yes={false} tone={C.up} />
      <Chip x={475} y={490} w={330} label="Voting rights" yes={false} tone={C.up} />
      <Chip x={830} y={490} w={360} label="Price change" yes tone={C.gold} />
      <T x={640} y={680} size={36} fill={C.muted} anchor="middle" weight={600}>A CFD follows the price. You never hold the asset.</T>
    </Frame>
  );
}

/** Module cover: a slice, a basket and a pair of coins. */
export function M2Cover({ alt, decorative }: ArtProps) {
  return (
    <Frame w={1200} h={800} alt={alt} decorative={decorative}>
      <Pie cx={240} cy={400} r={150} />
      <rect x={470} y={270} width={260} height={260} rx={36} fill="none" stroke={C.emerald} strokeWidth={8} />
      <Chips x={502} y={302} cols={3} rows={3} size={56} gap={14} />
      <Coin cx={900} cy={400} r={78} fill={C.gold} glyph="€" size={96} />
      <Coin cx={1012} cy={400} r={78} fill={C.emerald} glyph="$" size={96} />
    </Frame>
  );
}
