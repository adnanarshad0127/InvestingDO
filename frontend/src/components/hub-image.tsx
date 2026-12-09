"use client";

import Image from "next/image";
import { useState } from "react";
import type { HomeImage } from "@/config/home-images";
import { cn } from "@/lib/utils";

/**
 * A picture that fills its frame (`object-cover w-full h-full`). The frame decides the size and shape; the picture is
 * cropped to fit. If the picture cannot load, the neutral placeholder named in the config is shown instead.
 */
export function HubImage({
  image,
  sizes,
  priority = false,
  className,
}: {
  image: HomeImage;
  /** Tells the browser how wide the picture is shown, so it downloads the right size. */
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      src={failed ? image.placeholder : image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
