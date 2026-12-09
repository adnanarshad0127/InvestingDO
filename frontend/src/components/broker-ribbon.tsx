import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { logoBoxWidth, namemarkFor, resolveBrokerLogo } from "@/config/broker-logos";
import { brokerMonogram, brokerTone } from "@/lib/broker-logo-style";
import { splitWords } from "@/components/fx-split";

export type RibbonBroker = {
  slug: string;
  name: string;
  logo_path: string;
  rating: number | null;
  is_sample: boolean;
};

/** Roughly how wide one broker is in the strip (measured: about 226px with its padding), and how fast it moves. Together they set the animation time (about 66 s per loop for 16 brokers). */
const ITEM_WIDTH_PX = 226;
const SPEED_PX_PER_SECOND = 55;
/** One copy of the list must be wider than the widest screen, or a gap would show at the end of the loop. */
const MIN_ITEMS_PER_COPY = 16;

// Box size in pixels. It was 40 / 6 / 140 until 2 Nov 2026, when the logos were enlarged by about 40% (wordmarks 28% to 45% larger).
const LOGO_HEIGHT = 56;
const LOGO_PAD = 8;
const LOGO_MAX_WIDTH = 200;
/** Every size below is multiplied by --logo-scale, which is 0.85 on phones (so two or more logos fit on screen) and 1 from the sm breakpoint up. */
const u = (px: number) => `calc(${px}px * var(--logo-scale, 1))`;

/** The broker's logo on a small white box, at its real shape, drawn muted until the pointer is over it. */
function StripLogo({ b }: { b: RibbonBroker }) {
  const logo = resolveBrokerLogo(b.slug, b.logo_path);
  const namemark = namemarkFor(b.slug, b.logo_path);
  if (logo && namemark) {
    // An icon-only logo: the icon and the broker's name side by side on one white box, like a full logo.
    const icon = LOGO_HEIGHT - 2 * LOGO_PAD;
    return (
      <span
        className="inline-flex shrink-0 items-center gap-3 overflow-hidden rounded-xl bg-white opacity-70 grayscale transition duration-300 group-hover/broker:opacity-100 group-hover/broker:grayscale-0 group-focus-visible/broker:opacity-100 group-focus-visible/broker:grayscale-0"
        style={{ height: u(LOGO_HEIGHT), paddingLeft: u(LOGO_PAD), paddingRight: u(LOGO_PAD + 8) }}
      >
        <Image src={logo.src} alt="" width={logo.w} height={logo.h} unoptimized loading="eager" fetchPriority="low" className="shrink-0 object-contain" style={{ width: u(icon), height: u(icon) }} />
        <span className="flex flex-col justify-center font-display leading-none" style={{ color: namemark.color }} aria-hidden="true">
          <span className="whitespace-nowrap" style={{ fontSize: u(Math.round(LOGO_HEIGHT * 0.38)), fontWeight: namemark.weight, letterSpacing: `${namemark.tracking}em` }}>
            {namemark.main}
          </span>
          {namemark.rest && (
            <span className="mt-1 whitespace-nowrap font-semibold uppercase tracking-[0.2em] opacity-70" style={{ fontSize: u(Math.round(LOGO_HEIGHT * 0.2)) }}>
              {namemark.rest}
            </span>
          )}
        </span>
      </span>
    );
  }
  if (logo) {
    const width = logoBoxWidth(logo, LOGO_HEIGHT, LOGO_PAD, LOGO_MAX_WIDTH);
    return (
      <span
        className="grid shrink-0 place-items-center overflow-hidden rounded-xl bg-white opacity-70 grayscale transition duration-300 group-hover/broker:opacity-100 group-hover/broker:grayscale-0 group-focus-visible/broker:opacity-100 group-focus-visible/broker:grayscale-0"
        style={{ width: u(width), height: u(LOGO_HEIGHT), padding: u(LOGO_PAD) }}
      >
        {/* eager: a logo that has not loaded yet would show as an empty box when the strip slides it into view */}
        <Image src={logo.src} alt="" width={logo.w} height={logo.h} unoptimized loading="eager" fetchPriority="low" className="h-full w-full object-contain" />
      </span>
    );
  }
  // No logo file yet: the same two-letter badge as everywhere else, with the name beside it so the broker is still recognisable.
  const tone = brokerTone(b.slug || b.name);
  return (
    <>
      <span
        className="grid shrink-0 place-items-center overflow-hidden rounded-xl font-display text-base font-extrabold tracking-tight opacity-70 grayscale transition duration-300 group-hover/broker:opacity-100 group-hover/broker:grayscale-0"
        style={{ width: u(LOGO_HEIGHT), height: u(LOGO_HEIGHT), backgroundColor: tone.bg, color: tone.fg }}
        aria-hidden="true"
      >
        {brokerMonogram(b.name)}
      </span>
      <span className="whitespace-nowrap text-lg font-semibold text-white/70 transition-colors group-hover/broker:text-white">{b.name}</span>
    </>
  );
}

/**
 * "The brokers we review and compare": a quiet row of broker logos in the dark, like a "companies that use us" strip,
 * placed under the hero (it used to sit above it). Logos only: no ratings, no scrollbar, no play or pause button.
 *
 * How the loop works: the track holds the same list twice and slides left by exactly half of its own width
 * (see "ticker-scroll" in globals.css), so the second copy lands where the first one started. The second copy is hidden
 * from screen readers and from the tab key, so each broker is announced and focusable once. The strip stops while the
 * pointer is over it or a link has keyboard focus.
 *
 * It always moves, even when the visitor's system has "reduce motion" switched on (on Windows: Settings > Accessibility >
 * Visual effects > Animation effects off). That is on purpose: the site owner wants the strip to run like the price tickers,
 * and with that Windows setting off it used to stand still as a wrapped row. `data-play="true"` is what keeps it running
 * (see "animate-ticker" in globals.css). To make it respect the setting again, remove `data-play` and add back
 * `motion-reduce:` classes that show one centred, wrapped row.
 */
export function BrokerRibbon({ brokers }: { brokers: RibbonBroker[] }) {
  if (brokers.length === 0) return null;

  const reps = Math.max(1, Math.ceil(MIN_ITEMS_PER_COPY / brokers.length));
  const perCopy = brokers.length * reps;
  const seconds = Math.max(30, Math.round((perCopy * ITEM_WIDTH_PX) / SPEED_PX_PER_SECOND));
  // One copy of the list = the brokers repeated `reps` times. Only the first run of the brokers is "real"; the repeats exist
  // just to make the strip wide enough, so they are hidden from screen readers and the tab key.
  const copy = Array.from({ length: reps }, (_, r) => brokers.map((b) => ({ b, repeat: r > 0 }))).flat();

  const renderCopy = (secondCopy: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={secondCopy || undefined}>
      {copy.map(({ b, repeat }, i) => {
        const extra = secondCopy || repeat;
        return (
          <li key={`${b.slug}-${i}`} className="shrink-0" aria-hidden={extra || undefined}>
            <Link
              href={`/brokers/${b.slug}`}
              aria-label={b.name}
              tabIndex={extra ? -1 : undefined}
              className="group/broker flex items-center gap-3 px-6 py-2 outline-offset-2 sm:px-8"
            >
              <StripLogo b={b} />
              {b.is_sample && (
                <span className="whitespace-nowrap rounded-full border border-white/20 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-white/60">Sample</span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <section aria-labelledby="broker-strip-heading" className="relative overflow-hidden bg-forest py-14 text-white [--logo-scale:0.85] sm:py-[4.5rem] sm:[--logo-scale:1]">
      <h2 id="broker-strip-heading" data-fx="words" className="mx-auto max-w-[1170px] px-5 text-center font-display text-xl leading-snug sm:text-[1.75rem]">
        {splitWords(
          <>
            <span className="font-medium text-white/55">The brokers we</span> <span className="font-extrabold text-white">review and compare</span>
          </>,
        )}
      </h2>

      <div className="ticker-viewport mt-9 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)] sm:mt-11">
        <div
          className="animate-ticker flex w-max"
          data-play="true"
          style={{ "--ticker-duration": `${seconds}s` } as CSSProperties}
        >
          {renderCopy(false)}
          <div className="flex">{renderCopy(true)}</div>
        </div>
      </div>
    </section>
  );
}
