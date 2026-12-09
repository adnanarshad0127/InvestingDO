"use client";

import { Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";
import { useImageFallback } from "@/lib/use-image-fallback";

/**
 * The picture beside a headline. The backend only sends articles that have one, but a publisher's image server can
 * still be down or refuse the request, so a broken or missing picture falls back to a quiet tile with the
 * source's initial (never the browser's broken-image icon).
 */
export function NewsThumbnail({ src, source, className = "aspect-[16/9] w-full" }: { src: string | null; source?: string; className?: string }) {
  const { failed, imgRef, onError } = useImageFallback(src);

  if (!src || failed) {
    const initial = source?.trim().charAt(0).toUpperCase();
    return (
      <div className={cn("relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-emerald/15 to-sage-deep", className)}>
        <Newspaper className="absolute h-10 w-10 text-muted/30" aria-hidden="true" />
        {initial && <span className="relative text-2xl font-black text-muted">{initial}</span>}
      </div>
    );
  }

  return (
    // Deliberately a raw <img>, not next/image: these thumbnails come from whatever domain each publisher uses,
    // which would mean wildcarding next.config's remotePatterns to every possible host. `no-referrer` stops
    // publishers that block hotlinking from refusing the picture because it was requested from our site.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={cn("shrink-0 bg-sage-deep object-cover", className)}
      onError={onError}
    />
  );
}
