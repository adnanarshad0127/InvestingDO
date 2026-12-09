import { Arrow, C, Card, Frame, T } from "./primitives";

export type ArtProps = { alt: string; decorative?: boolean };

/** Bars growing away from a centre line: green bids on the left, red asks on the right. */
function Book({ cx, y0, step, h, bidW, askW, gap }: { cx: number; y0: number; step: number; h: number; bidW: number[]; askW: number[]; gap: number }) {
  return (
    <g>
      {bidW.map((w, i) => (
        <rect key={`b${i}`} x={cx - gap - w} y={y0 + i * step} width={w} height={h} rx={10} fill={C.up} />
      ))}
      {askW.map((w, i) => (
        <rect key={`a${i}`} x={cx + gap} y={y0 + i * step} width={w} height={h} rx={10} fill={C.down} />
      ))}
    </g>
  );
}

/** Buyers and sellers, with a trade where they meet. */
export function M1Meet({ alt, decorative }: ArtProps) {
  const bids = ["50.20", "50.19", "50.17"];
  const asks = ["50.22", "50.23", "50.25"];
  return (
    <Frame alt={alt} decorative={decorative}>
      <T x={300} y={140} size={58} fill={C.up} anchor="middle" weight={800}>BIDS</T>
      <T x={300} y={190} size={36} fill={C.muted} anchor="middle" weight={600}>buyers</T>
      <T x={980} y={140} size={58} fill={C.down} anchor="middle" weight={800}>ASKS</T>
      <T x={980} y={190} size={36} fill={C.muted} anchor="middle" weight={600}>sellers</T>
      <line x1={640} x2={640} y1={225} y2={585} stroke={C.muted} strokeWidth={3} strokeDasharray="10 12" />
      <Book cx={640} y0={250} step={116} h={84} bidW={[220, 300, 380]} askW={[200, 280, 360]} gap={80} />
      {bids.map((p, i) => (
        <T key={p} x={540} y={250 + i * 116 + 58} size={40} fill={C.ink} anchor="end" weight={800}>{p}</T>
      ))}
      {asks.map((p, i) => (
        <T key={p} x={740} y={250 + i * 116 + 58} size={40} fill={C.ink} weight={800}>{p}</T>
      ))}
      <circle cx={640} cy={410} r={46} fill={C.gold} />
      <T x={640} y={422} size={30} fill={C.ink} anchor="middle" weight={800}>deal</T>
      <T x={640} y={672} size={40} fill={C.text} anchor="middle" weight={700}>A trade happens where they meet</T>
    </Frame>
  );
}

/** Bid, ask and the gap between them. */
export function M1Spread({ alt, decorative }: ArtProps) {
  return (
    <Frame alt={alt} decorative={decorative}>
      <line x1={120} x2={1160} y1={430} y2={430} stroke={C.edge} strokeWidth={6} strokeLinecap="round" />
      <line x1={400} x2={400} y1={350} y2={466} stroke={C.up} strokeWidth={8} strokeLinecap="round" />
      <line x1={880} x2={880} y1={350} y2={466} stroke={C.down} strokeWidth={8} strokeLinecap="round" />
      <Card x={250} y={110} w={300} h={240} stroke={C.up} />
      <T x={400} y={172} size={38} fill={C.muted} anchor="middle">BID</T>
      <T x={400} y={262} size={66} fill={C.up} anchor="middle" weight={800}>1.1000</T>
      <T x={400} y={320} size={36} fill={C.muted} anchor="middle" weight={600}>you sell here</T>
      <Card x={730} y={110} w={300} h={240} stroke={C.down} />
      <T x={880} y={172} size={38} fill={C.muted} anchor="middle">ASK</T>
      <T x={880} y={262} size={66} fill={C.down} anchor="middle" weight={800}>1.1002</T>
      <T x={880} y={320} size={36} fill={C.muted} anchor="middle" weight={600}>you buy here</T>
      <path d="M400 506 V534 H880 V506" fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <T x={640} y={608} size={46} fill={C.gold} anchor="middle" weight={800}>SPREAD</T>
      <T x={640} y={668} size={40} fill={C.text} anchor="middle">0.0002 = 2 pips</T>
    </Frame>
  );
}

/** Your order goes to the broker, which either passes it on or takes the other side. */
export function M1Maker({ alt, decorative }: ArtProps) {
  return (
    <Frame alt={alt} decorative={decorative}>
      <Card x={50} y={290} w={230} h={150} />
      <T x={165} y={380} size={52} anchor="middle" weight={800}>YOU</T>
      <Arrow x1={286} y1={365} x2={410} y2={365} color={C.text} />
      <T x={348} y={330} size={32} fill={C.muted} anchor="middle" weight={600}>order</T>
      <Card x={416} y={265} w={270} h={200} stroke={C.emerald} />
      <T x={551} y={380} size={50} fill={C.emerald} anchor="middle" weight={800}>BROKER</T>
      <Arrow x1={692} y1={330} x2={836} y2={222} color={C.up} />
      <Card x={842} y={100} w={390} h={200} stroke={C.up} />
      <T x={1037} y={188} size={44} anchor="middle" weight={800}>Market makers</T>
      <T x={1037} y={244} size={34} fill={C.muted} anchor="middle" weight={600}>order passed on</T>
      <Arrow x1={692} y1={400} x2={836} y2={508} color={C.gold} />
      <Card x={842} y={420} w={390} h={200} stroke={C.gold} />
      <T x={1037} y={508} size={44} anchor="middle" weight={800}>The broker</T>
      <T x={1037} y={564} size={34} fill={C.gold} anchor="middle" weight={700}>takes the other side</T>
      <T x={640} y={686} size={36} fill={C.muted} anchor="middle" weight={600}>Which path your order takes depends on the broker</T>
    </Frame>
  );
}

/** One shared book on an exchange, against many dealers in forex. */
export function M1Otc({ alt, decorative }: ArtProps) {
  const ring = Array.from({ length: 8 }, (_, k) => {
    const a = (k * 45 * Math.PI) / 180;
    return [330 + 200 * Math.cos(a), 330 + 200 * Math.sin(a)] as const;
  });
  const mesh = Array.from({ length: 6 }, (_, k) => {
    const a = ((k * 60 - 90) * Math.PI) / 180;
    return [950 + 170 * Math.cos(a), 330 + 170 * Math.sin(a)] as const;
  });
  const pairs: [number, number][] = [];
  for (let i = 0; i < mesh.length; i++) for (let j = i + 1; j < mesh.length; j++) pairs.push([i, j]);
  return (
    <Frame alt={alt} decorative={decorative}>
      <Card x={40} y={90} w={580} h={480} />
      {ring.map(([x, y], i) => (
        <line key={i} x1={x.toFixed(1)} y1={y.toFixed(1)} x2={330} y2={330} stroke={C.edge} strokeWidth={4} />
      ))}
      {ring.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={22} fill={C.muted} />
      ))}
      <rect x={245} y={270} width={170} height={120} rx={18} fill={C.emerald} />
      {[300, 330, 360].map((y, i) => (
        <rect key={y} x={268} y={y - 7} width={[110, 80, 96][i]} height={14} rx={7} fill={C.ink} />
      ))}
      <T x={330} y={648} size={38} anchor="middle" weight={800}>Exchange: one shared book</T>

      <Card x={660} y={90} w={580} h={480} />
      {pairs.map(([i, j]) => (
        <line key={`${i}-${j}`} x1={mesh[i][0].toFixed(1)} y1={mesh[i][1].toFixed(1)} x2={mesh[j][0].toFixed(1)} y2={mesh[j][1].toFixed(1)} stroke={C.edge} strokeWidth={4} />
      ))}
      {mesh.map(([x, y], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={34} fill={C.gold} />
      ))}
      <T x={950} y={648} size={38} anchor="middle" weight={800}>Forex: many dealers</T>
    </Frame>
  );
}

/** Module cover: no words, just the book. */
export function M1Cover({ alt, decorative }: ArtProps) {
  return (
    <Frame w={1200} h={800} alt={alt} decorative={decorative}>
      <line x1={600} x2={600} y1={110} y2={690} stroke={C.muted} strokeWidth={3} strokeDasharray="10 12" />
      <Book cx={600} y0={150} step={112} h={80} bidW={[260, 340, 420, 300, 220]} askW={[240, 320, 400, 280, 200]} gap={64} />
      <circle cx={600} cy={430} r={48} fill={C.gold} />
    </Frame>
  );
}
