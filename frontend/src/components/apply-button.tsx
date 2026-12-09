import { ArrowUpRight } from "lucide-react";
import { BROKER_LINK_REL, getRegisterUrl } from "@/lib/broker-links";
import { Kinetic } from "@/components/fx-text";
import { cn } from "@/lib/utils";

type Props = {
  slug: string;
  name: string;
  /** Short label for where the button sits (card, review, compare, bonus, banner). Shown in the click report. */
  source: string;
  /** Tells apart two buttons for the same broker on one page (the offer's name, or "sidebar"). Becomes part of the spoken name. */
  detail?: string;
  className?: string;
  variant?: "solid" | "dark";
  children?: React.ReactNode;
};

/**
 * Opens /go/<slug>, which counts the click and redirects to the referral link.
 * Marked rel="sponsored" because it can earn a commission.
 */
export function ApplyButton({ slug, name, source, detail, className, variant = "solid", children }: Props) {
  return (
    <a
      href={getRegisterUrl(slug, source)}
      target="_blank"
      rel={BROKER_LINK_REL}
      aria-label={`${children ?? "Open account"} with ${name}${detail ? `: ${detail}` : ""} (opens the broker's site in a new tab)`}
      className={cn(
        "group/btn fx-shine inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-[0.8rem] font-bold uppercase tracking-wide transition-colors duration-300",
        variant === "solid" ? "bg-emerald text-forest hover:bg-emerald-dark hover:text-white" : "bg-forest text-white hover:bg-emerald hover:text-forest",
        className,
      )}
    >
      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" aria-hidden="true" />
      <Kinetic>{children ?? "Open account"}</Kinetic>
    </a>
  );
}
