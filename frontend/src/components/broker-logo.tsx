import Image from "next/image";
import { logoBoxWidth, resolveBrokerLogo } from "@/config/broker-logos";
import { brokerMonogram, brokerTone } from "@/lib/broker-logo-style";
import { cn } from "@/lib/utils";

/** Box heights in pixels: sm = comparison table, md = broker card, lg = review page. */
const HEIGHTS = { sm: 40, md: 56, lg: 64 } as const;
const PADDING = { sm: 5, md: 6, lg: 7 } as const;
/** The widest a wordmark's box may get, as a multiple of the box height, so it never crowds the name beside it. */
const MAX_WIDTH_FACTOR = { sm: 3, md: 2.6, lg: 2.75 } as const;

/**
 * A broker's logo on a white box, drawn at its real shape (a wide wordmark stays wide, a square icon stays square;
 * see src/config/broker-logos.ts). With no logo file the box shows a two-letter code on a colour that is the same
 * every time for that broker, so no two brokers look alike.
 */
export function BrokerLogo({ name, slug, src, size = "md", className }: { name: string; slug?: string; src?: string; size?: keyof typeof HEIGHTS; className?: string }) {
  const logo = resolveBrokerLogo(slug, src);
  const height = HEIGHTS[size];

  if (!logo) {
    const tone = brokerTone(slug || name);
    return (
      <span
        className={cn("grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line", className)}
        style={{ width: height, height, backgroundColor: tone.bg }}
      >
        <span className="font-display text-lg font-extrabold tracking-tight" style={{ color: tone.fg }} aria-hidden="true">
          {brokerMonogram(name)}
        </span>
      </span>
    );
  }

  const pad = PADDING[size];
  const width = logoBoxWidth(logo, height, pad, Math.round(height * MAX_WIDTH_FACTOR[size]));
  return (
    <span
      className={cn("grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white", className)}
      style={{ width, height, padding: pad }}
    >
      <Image src={logo.src} alt={`${name} logo`} width={logo.w} height={logo.h} unoptimized className="h-full w-full object-contain" />
    </span>
  );
}
