/**
 * The broker logos, in one place.
 *
 * The files live in /public/images/brokers/ and are copies of the files in your "Logos" folder (same artwork, one file
 * per broker, named after the broker's slug). Each logo is drawn at its real shape: a wide wordmark stays wide and a
 * square icon stays square. Nothing is stretched, cropped or recoloured.
 *
 * HOW A BROKER'S LOGO IS CHOSEN
 *   1. The "Logo file" saved for that broker in /admin/brokers, if there is one.
 *   2. Otherwise the file listed below for the broker's slug.
 *   3. Otherwise a two-letter badge (every broker listed today has a logo file).
 *
 * TO ADD OR CHANGE ONE: put the file in /public/images/brokers/, add one line below with its real pixel size
 * (width and height, from the file's properties), and use the broker's slug as the key.
 * A logo set in /admin/brokers that is not listed here is drawn as a square.
 */
export type BrokerLogoFile = {
  /** Public path of the file. */
  src: string;
  /** Real pixel size of the file (for an SVG: the width and height written in the file). */
  w: number;
  h: number;
};

const file = (name: string, w: number, h: number): BrokerLogoFile => ({ src: `/images/brokers/${name}`, w, h });

export const BROKER_LOGOS: Record<string, BrokerLogoFile> = {
  "acy-securities": file("acy-securities.svg", 3521, 1644), // wordmark, from ACY_Securities.svg
  avatrade: file("avatrade.svg", 581, 84), // wordmark, from AvaTrade.svg
  "blackbull-markets": file("blackbull-markets.png", 128, 128), // icon, from BlackBull_Markets.png
  bismarkets: file("bismarkets.png", 294, 72), // wordmark with emblem (dark text, for light backgrounds), from bismarkets.com/logo-light.webp, added 2 Nov 2026
  "blueberry-markets": file("blueberry-markets.png", 128, 128), // icon, from Blueberry_Markets.png
  exness: file("exness.png", 128, 128), // icon, from Exness.png
  fxtm: file("fxtm.svg", 188, 60), // wordmark on its own dark badge, from FXTM.svg
  "gtc-fx": file("gtc-fx.png", 800, 287), // emblem and wordmark (navy and gold), from gtcfx.com (the supplied file was WebP inside a .png name; saved as a real PNG), added 2 Nov 2026
  "ic-markets": file("ic-markets.png", 259, 50), // wordmark (dark text, for light backgrounds), from IC_Markets.png
  "mh-markets": file("mh-markets.svg", 199, 36), // wordmark, from MHMarkets.svg
  "multibank-group": file("multibank-group.svg", 166, 24), // wordmark, from MultiBank.svg
  pepperstone: file("pepperstone.png", 128, 128), // icon, from Pepperstone.png
  primexbt: file("primexbt.svg", 109, 16), // black wordmark, from primexbt.com, added 2 Nov 2026
  "vida-markets": file("vida-markets.png", 545, 100), // its white wordmark on its own dark badge (made from the supplied vida-markets.png), added 2 Nov 2026
  xellion: file("xellion.svg", 232, 58), // its white wordmark and yellow X on a dark badge (the supplied xellion.svg inside a dark rectangle), added 2 Nov 2026
  xm: file("xm.png", 128, 128), // icon, from XM.png
};

/**
 * NAMES FOR ICON-ONLY LOGOS (added 2 Nov 2026)
 *
 * Four of the supplied logo files are just an icon with no company name in them (BlackBull, Blueberry, Exness,
 * Pepperstone). Where a logo stands on its own, as in the homepage strip, the name is written beside the icon as live
 * text, in the case, weight and colour each broker normally uses. These are NOT copies of the brokers' own lettering:
 * they are our own text in the site's headline font, chosen to sit well next to the icon. XM needs none (its icon already
 * reads "XM"). The five logos added on 2 Nov 2026 already contain their names.
 *
 * Sources for the choices: BlackBull's brand-usage guide (black and white logo, name written "BlackBull", trading name
 * "BlackBull Markets"); Exness' brand colours (black #070E20 and yellow #FFDE02) and its lowercase "exness" wordmark;
 * Blueberry and Pepperstone have no public guide we could read, so those two are our best match (check them against
 * the brokers' own sites). To change one, edit its line; to add another, add its slug.
 */
export type Namemark = {
  /** The name as written in the heavier line. */
  main: string;
  /** An optional second word ("Markets"), drawn small, in capitals, under the name. */
  rest?: string;
  weight: number;
  /** Letter spacing in em (negative = tighter). */
  tracking: number;
  /** Text colour; it sits on a white box. */
  color: string;
};

export const BROKER_NAMEMARKS: Record<string, Namemark> = {
  "blackbull-markets": { main: "BlackBull", rest: "Markets", weight: 800, tracking: -0.01, color: "#000000" },
  "blueberry-markets": { main: "Blueberry", rest: "Markets", weight: 800, tracking: -0.01, color: "#0a0a0a" },
  exness: { main: "exness", weight: 800, tracking: -0.025, color: "#070e20" },
  pepperstone: { main: "pepperstone", weight: 700, tracking: -0.015, color: "#0b1b3a" },
};

/** The name to write beside a broker's icon, or null when its logo already carries the name (or it has no logo file). */
export function namemarkFor(slug?: string, logoPath?: string | null): Namemark | null {
  const path = (logoPath ?? "").trim();
  if (path && !BY_PATH.has(path)) return null; // a logo set in /admin that we do not know: leave it alone
  return (slug && BROKER_NAMEMARKS[slug]) || null;
}

const BY_PATH = new Map(Object.values(BROKER_LOGOS).map((l) => [l.src, l]));

/** The logo to draw for a broker, or null when it has none (then the two-letter badge is shown). */
export function resolveBrokerLogo(slug?: string, logoPath?: string | null): BrokerLogoFile | null {
  const path = (logoPath ?? "").trim();
  if (path) return BY_PATH.get(path) ?? { src: path, w: 1, h: 1 };
  return (slug && BROKER_LOGOS[slug]) || null;
}

/**
 * Size of the white box that holds a logo: always `height` tall, as wide as the logo's shape asks for
 * (never narrower than a square, never wider than `maxWidth`). The picture inside is fitted, never stretched.
 */
export function logoBoxWidth(logo: BrokerLogoFile, height: number, pad: number, maxWidth: number): number {
  const wanted = (height - 2 * pad) * (logo.w / logo.h) + 2 * pad;
  return Math.round(Math.min(Math.max(wanted, height), maxWidth));
}
