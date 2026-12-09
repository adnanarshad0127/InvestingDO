/**
 * The three pictures on the homepage, in one place.
 *
 * To change a picture: either replace the file named in `src` (same name, same shape) or point `src` at a new file in
 * /public. Photos live in /public/images/home/.
 *
 * `placeholder` is the neutral stand-in in /public/assets/placeholders/. It is what the page shows if the picture in
 * `src` is missing or fails to load, so a section is never left with a broken-image icon. The currency and crypto
 * placeholders keep the exact paths /assets/placeholders/currency-hero.png and /assets/placeholders/crypto-hero.png.
 *
 * Pictures sit in tall (vertical) frames and are cropped to fill them (object-cover), so keep the subject in the middle.
 */
export type HomeImage = {
  /** The picture shown now. */
  src: string;
  /** The stand-in shown if `src` cannot be loaded. */
  placeholder: string;
  alt: string;
  /** Real pixel size of `src` (lets the browser reserve the space). */
  width: number;
  height: number;
};

export const HOME_IMAGES = {
  currencies: {
    src: "/images/home/currency-hero.webp", // from Pictures\Pic3.jpg (several screens of forex charts)
    placeholder: "/assets/placeholders/currency-hero.png",
    alt: "Forex Markets",
    width: 1100,
    height: 1650,
  },
  stocks: {
    src: "/images/home/stocks-desk.webp", // from Pictures\Pic4.jpg (a trader at work)
    placeholder: "/assets/placeholders/stocks-hero.png",
    alt: "Stock market analysis desk",
    width: 900,
    height: 1350,
  },
  crypto: {
    src: "/images/home/crypto-hero.webp", // from Pictures\Pic_1.jpg (BTC/USDT chart on a phone)
    placeholder: "/assets/placeholders/crypto-hero.png",
    alt: "Crypto Assets",
    width: 1100,
    height: 1144,
  },
} as const satisfies Record<string, HomeImage>;
