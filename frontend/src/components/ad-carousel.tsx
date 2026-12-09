"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { BannerCarousel } from "@/config/banners";
import { BROKER_LINK_REL } from "@/lib/broker-links";
import { cn } from "@/lib/utils";

/**
 * A rotating banner slider. Pauses on hover and focus, and does not auto-rotate for people who prefer reduced motion.
 * A slide with a `mobile` image shows that image on phones (below the sm breakpoint) and the desktop image from there up.
 * The dots sit under the picture, never on it, so the risk line printed on every banner stays readable.
 */
export type DotsStyle = "light" | "dark" | "pill" | "none";

/** `dots` picks the dot colours for the background behind them: "light" for a light page, "dark" for a dark one, "pill" for either (the dots sit on a small white pill), "none" for no dots. */
export function AdCarousel({ carousel, dots = "light" }: { carousel: BannerCarousel; dots?: DotsStyle }) {
  const { slides, intervalMs = 6000, startAt = 0 } = carousel;
  const [index, setIndex] = useState(Math.min(startAt, slides.length - 1));
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), intervalMs);
    return () => window.clearInterval(id);
  }, [paused, slides.length, intervalMs]);

  if (slides.length === 0) return null;
  const { width, height } = carousel.stageDesktop;
  const mobileStage = carousel.stageMobile;
  const slide = slides[index] ?? slides[0];
  const mobile = slide.mobile;

  const link = (picture: React.ReactNode) =>
    slide.href ? (
      <a href={slide.href} target="_blank" rel={BROKER_LINK_REL} aria-label={`${slide.altText} (advertisement, opens in a new tab)`} className="block h-full w-full">
        {picture}
      </a>
    ) : (
      picture
    );

  return (
    <div
      className="mx-auto w-full"
      style={{ maxWidth: width }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={cn("relative overflow-hidden rounded-xl", mobile && "hidden sm:block")} style={{ aspectRatio: `${width} / ${height}` }}>
        {link(<Image src={slide.imageUrl} alt={slide.altText} fill unoptimized className="object-contain" />)}
      </div>
      {mobile && (
        <div className="relative mx-auto overflow-hidden rounded-xl sm:hidden" style={{ maxWidth: mobileStage.width, aspectRatio: `${mobileStage.width} / ${mobileStage.height}` }}>
          {link(<Image src={mobile.imageUrl} alt={slide.altText} fill unoptimized className="object-contain" />)}
        </div>
      )}
      {slides.length > 1 && dots !== "none" && (
        <div className={cn("mt-2 flex justify-center gap-2", dots === "pill" && "mx-auto w-fit rounded-full bg-white/90 px-2.5 py-1.5")}>
          {slides.map((s, i) => (
            <button
              key={s.imageUrl}
              type="button"
              aria-label={`Show banner ${i + 1} of ${slides.length}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn("h-2.5 w-2.5 rounded-full transition-colors", dots === "dark" ? "bg-white/35" : "bg-ink/25", i === index && "bg-emerald")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
