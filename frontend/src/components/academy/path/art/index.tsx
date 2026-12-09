import type { ReactElement } from "react";
import type { ArtKey } from "@/content/academy/modules";
import { M1Cover, M1Maker, M1Meet, M1Otc, M1Spread, type ArtProps } from "./art-m1";
import { M2Cfd, M2Cover, M2Etf, M2Pair, M2Stock, M2Three } from "./art-m2";
import { M3Anatomy, M3Cover, M3LineVsCandle, M3Timeframes, M3Volume } from "./art-m3";

/** Every academy picture, by key. TypeScript refuses to build if a key in the lesson data has no drawing here. */
const ART: Record<ArtKey, (p: ArtProps) => ReactElement> = {
  "m1-cover": M1Cover,
  "m1-meet": M1Meet,
  "m1-spread": M1Spread,
  "m1-maker": M1Maker,
  "m1-otc": M1Otc,
  "m2-cover": M2Cover,
  "m2-three": M2Three,
  "m2-stock": M2Stock,
  "m2-etf": M2Etf,
  "m2-pair": M2Pair,
  "m2-cfd": M2Cfd,
  "m3-cover": M3Cover,
  "m3-line-vs-candle": M3LineVsCandle,
  "m3-anatomy": M3Anatomy,
  "m3-timeframes": M3Timeframes,
  "m3-volume": M3Volume,
};

export function Art({ art, alt, decorative }: { art: ArtKey } & ArtProps) {
  const Draw = ART[art];
  return <Draw alt={alt} decorative={decorative} />;
}
