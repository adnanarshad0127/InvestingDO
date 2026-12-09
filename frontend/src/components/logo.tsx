"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LOGO } from "@/config/logo";
import { cn } from "@/lib/utils";

/**
 * The brand logo (the files and their sizes are set in src/config/logo.ts).
 *
 * - Header: tone="light" (the default) draws the dark-green version for a white bar.
 * - Footer: tone="dark" draws the white version for a dark background.
 * - Size: h-8 on phones, h-10 from the md breakpoint, width follows the artwork's shape (w-auto). The picture's real
 *   shape is also given as width/height, so the space is reserved before the file arrives and nothing moves.
 * - A slow light sweep crosses the lettering every few seconds (the .logo-sheen rule in globals.css). It is a masked
 *   gradient drawn over the logo, so the designer's artwork is never redrawn, and it stays off for visitors who ask their
 *   system for reduced motion.
 * - If the file cannot be loaded (wrong path, blocked, offline), the name is shown as live text of the same height, with
 *   the same colours, so the link never turns into an empty gap.
 */
export function Logo({
  tone = "light",
  className,
  priority = false,
}: {
  tone?: "light" | "dark";
  className?: string;
  /** Pass true for the logo in the header, so the browser fetches it first. */
  priority?: boolean;
}) {
  const src = tone === "dark" ? LOGO.dark : LOGO.light;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const imgRef = useRef<HTMLImageElement>(null);

  // A load error that happened before this component woke up in the browser fires no React event. If the picture has
  // already finished (complete), ask the browser once more with a throw-away image, which does report a missing file.
  // (naturalWidth is not used: an SVG without a fixed size can report 0 even when it loaded fine.)
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete) return;
    const probe = new window.Image();
    probe.onerror = () => setFailedSrc(src);
    probe.src = img.currentSrc || src;
    return () => {
      probe.onerror = null;
    };
  }, [src]);

  const [first, second] = LOGO.fallbackWords;

  return (
    <Link href="/" aria-label={`${first} ${second} home`} className={cn("inline-flex shrink-0 items-center", className)}>
      {failed ? (
        <span
          className="inline-flex h-8 items-center font-display text-[1.45rem] font-extrabold leading-none tracking-tight md:h-10 md:text-[1.8rem]"
          data-testid="logo-fallback"
        >
          <span className={tone === "dark" ? "text-white" : "text-ink"}>{first}</span>
          <span className={cn("fx-accent", tone === "light" && "fx-on-light")}>{second}</span>
        </span>
      ) : (
        <span className="logo-sheen relative inline-block leading-none" data-tone={tone} style={{ "--logo-mask": `url(${src})` } as CSSProperties}>
          <Image
            ref={imgRef}
            src={src}
            alt={LOGO.alt}
            width={LOGO.width}
            height={LOGO.height}
            priority={priority}
            unoptimized
            onError={() => setFailedSrc(src)}
            className="block h-8 w-auto md:h-10"
          />
        </span>
      )}
    </Link>
  );
}
