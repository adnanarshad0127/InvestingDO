/**
 * The site's "white". Pages, cards, buttons and boxes that are `bg-white` (and white text on dark areas) all use the
 * `--color-white` token in app/globals.css, set to a soft off-white so the pages are not glaring.
 *
 * TradingView widgets draw inside their own frame and need a real hex value, so this is the same colour written once more.
 * Keep the two equal: `npm run check:contrast` fails if they differ. To change the site's white, edit BOTH.
 */
export const OFF_WHITE = "#f2ecde";
