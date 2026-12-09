"use client";

import { useCallback, useState } from "react";

/**
 * Tracks whether an <img> failed to load so the caller can swap in a fallback.
 *
 * `onError` alone is not enough for server-rendered images: the browser starts fetching as soon as it parses
 * the SSR HTML, so a dead URL can fail *before* React hydrates and attaches the handler. The error event is
 * never replayed, so the page keeps the native broken-image icon forever. The ref callback runs when the
 * element is attached to the hydrated tree and catches that case (`complete` with no decoded pixels).
 *
 * The failure is recorded against the `src` it happened on, so a new `src` on the same component instance
 * starts fresh instead of inheriting the old failure.
 */
export function useImageFallback(src: string | null | undefined) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !!src && failedSrc === src;

  const imgRef = useCallback(
    (img: HTMLImageElement | null) => {
      if (img && src && img.complete && img.naturalWidth === 0) setFailedSrc(src);
    },
    [src],
  );
  const onError = useCallback(() => {
    if (src) setFailedSrc(src);
  }, [src]);

  return { failed, imgRef, onError };
}
