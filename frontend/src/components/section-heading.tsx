import { TrendingUp } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { splitWords } from "@/components/fx-split";
import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  /** Fade the eyebrow, title and lede up one after another on load. Defaults to on for an h1 (page heroes); other headings already animate through <Reveal>. */
  rise?: boolean;
  className?: string;
};

export function SectionHeading({ eyebrow, title, lede, align = "center", tone = "light", as: Tag = "h2", rise: riseProp, className }: Props) {
  const rise = riseProp ?? Tag === "h1";
  // Section headings (h2) animate as they scroll into view: eyebrow wipes in, title words rise one by one, intro sharpens.
  const scroll = !rise;
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl", className)}>
      <p
        data-fx={scroll ? "wipe" : "wipe-load"}
        className={cn(
          "mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]",
          align === "center" && "mx-auto w-fit",
          tone === "dark" ? "text-emerald" : "text-ink",
        )}
      >
        <TrendingUp className="h-4 w-4 text-emerald" aria-hidden="true" />
        {eyebrow}
      </p>
      <Tag
        data-fx={scroll ? "words" : "words-load"}
        className={cn(
          "text-balance text-4xl font-extrabold leading-[1.08] sm:text-5xl",
          tone === "dark" ? "text-white" : "fx-on-light text-ink",
        )}
      >
        {splitWords(title)}
      </Tag>
      {lede && (
        <p
          data-fx={scroll ? "blur" : undefined}
          className={cn("mt-5 text-pretty text-base leading-relaxed sm:text-lg", tone === "dark" ? "text-white/70" : "text-muted", rise && "fx-rise")}
          style={rise ? ({ "--fx-rise-delay": "420ms" } as CSSProperties) : undefined}
        >
          {lede}
        </p>
      )}
    </div>
  );
}
