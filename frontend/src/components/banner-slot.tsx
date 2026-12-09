import Image from "next/image";
import { BANNER_SLOTS, EXCLUSIVE_PAGES, type BannerContent, type BannerSlotConfig, type BannerSlotName } from "@/config/banners";
import { BROKER_LINK_REL } from "@/lib/broker-links";
import { cn } from "@/lib/utils";
import { AdCarousel } from "./ad-carousel";

function Content({ content, name }: { content: BannerContent; name: string }) {
  if (content.type === "image") {
    const img = (
      <>
        <Image
          src={content.imageUrl}
          alt={content.altText}
          width={content.imageWidth ?? 970}
          height={content.imageHeight ?? 120}
          unoptimized
          className={content.mobile ? "hidden h-auto max-w-full sm:block" : "h-auto max-w-full"}
        />
        {content.mobile && (
          <Image
            src={content.mobile.imageUrl}
            alt={content.altText}
            width={content.mobile.imageWidth ?? 320}
            height={content.mobile.imageHeight ?? 100}
            unoptimized
            className="h-auto max-w-full sm:hidden"
          />
        )}
      </>
    );
    return content.href ? (
      <a href={content.href} target="_blank" rel={BROKER_LINK_REL} aria-label={`${content.altText} (advertisement, opens in a new tab)`} className="inline-block">
        {img}
      </a>
    ) : (
      img
    );
  }
  if (content.type === "iframe") {
    return <iframe src={content.src} title={content.title} loading="lazy" className="h-full w-full border-0" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" />;
  }
  // Third-party ad tags run in a sandboxed frame with no access to this site, its cookies or its pages.
  return <iframe srcDoc={content.html} title={content.title || name} loading="lazy" className="h-full w-full border-0" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" />;
}

/**
 * Draws one ad slot from config/banners.ts. Disabled slots render nothing on the live site and a dashed
 * placeholder in development. `scope` is a broker slug: exclusive broker pages only show that broker's banners.
 * `band` wraps the ad in a full-width strip of that background (for example "bg-sage") so it sits between page sections;
 * `tone="dark"` is for a dark background (the market pages).
 */
export function BannerSlot({ name, scope, band, tone = "light" }: { name: BannerSlotName; scope?: string; band?: string; tone?: "light" | "dark" }) {
  const base = BANNER_SLOTS[name];
  const scoped = scope ? base.scoped?.[scope] : undefined;
  const exclusive = Boolean(scope && EXCLUSIVE_PAGES.includes(scope));
  const cfg: BannerSlotConfig = scoped ? { ...base, ...scoped, format: scoped.format ?? base.format } : base;

  const hidden = !cfg.enabled || (base.scopedOnly && !scoped) || (exclusive && !scoped);
  if (hidden) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div className="mx-auto my-6 grid max-w-[970px] place-items-center rounded-xl border-2 border-dashed border-line p-4 text-xs text-muted" style={{ minHeight: 60 }}>
        Banner slot &quot;{name}&quot; is off (config/banners.ts)
      </div>
    );
  }
  if (!cfg.content && !cfg.carousel) return null;

  const ad = (
    <aside aria-label="Advertisement" className={cn("mx-auto max-w-[1170px] px-5 text-center", band ? "py-6" : "my-8")}>
      <p className={cn("mb-1 text-[0.65rem] font-bold uppercase tracking-widest", tone === "dark" ? "text-mkt-muted" : "text-muted")}>Advertisement</p>
      <div className="mx-auto flex items-center justify-center overflow-hidden" style={cfg.content?.type === "iframe" || cfg.content?.type === "script" ? { height: cfg.heightDesktop ?? 120 } : undefined}>
        {cfg.carousel ? <AdCarousel carousel={cfg.carousel} dots={tone} /> : cfg.content ? <Content content={cfg.content} name={name} /> : null}
      </div>
    </aside>
  );
  return band ? <div className={band}>{ad}</div> : ad;
}
