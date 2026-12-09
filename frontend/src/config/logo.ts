/**
 * The brand logo, in one place.
 *
 * The files are copies of the ones in your "investing-do-candle-d" folder and live in /public/images/logo/ (a file there
 * is served at /images/logo/<name>, so a browser never needs your PC path). Nothing is redrawn or recoloured.
 *
 * WHICH FILE GOES WHERE
 *   - light: the header and any white page area (dark-green letters, green "Do").
 *   - dark:  the footer and any dark area (white letters, bright-green "Do").
 *   To use the two-word version ("Investing Do") or the tagline version, change the file names below, nothing else.
 *
 * The size is the shape of the artwork (its viewBox), so the logo gets its room before it loads and the page never jumps.
 */
export const LOGO = {
  /** Read out by screen readers and shown if the picture cannot be seen. */
  alt: "Investing Do Candle Logo",
  /** The words drawn as live text if the picture fails to load. */
  fallbackWords: ["Investing", "Do"] as const,
  /** Shape of the artwork (391.92 by 72 in the SVG's viewBox, rounded). */
  width: 392,
  height: 72,
  light: "/images/logo/D_horizontal_light.svg",
  dark: "/images/logo/D_horizontal_dark.svg",
} as const;
