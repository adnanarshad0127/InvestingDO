import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Kinetic } from "@/components/fx-text";
import { cn } from "@/lib/utils";

type Variant = "solid" | "outline" | "white" | "dark" | "ghost-dark";

const variants: Record<Variant, string> = {
  solid: "bg-emerald text-forest hover:bg-emerald-dark hover:text-white",
  outline: "border border-emerald text-ink hover:bg-emerald hover:text-forest",
  white: "bg-white text-ink hover:bg-emerald hover:text-forest",
  dark: "bg-forest text-white hover:bg-emerald hover:text-forest",
  "ghost-dark": "border border-white/30 text-white hover:border-emerald hover:text-emerald",
};

type Props = Omit<ComponentProps<typeof Link>, "className" | "children"> & {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  icon?: boolean;
};

/** The pill button used across the site (matches the template's rounded CTAs). */
export function ButtonLink({ children, variant = "solid", className, icon = true, ...rest }: Props) {
  return (
    <Link
      {...rest}
      className={cn(
        "group/btn fx-shine inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-[0.8rem] font-bold uppercase tracking-wide transition-colors duration-300",
        variants[variant],
        className,
      )}
    >
      {icon && (
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
          aria-hidden="true"
        />
      )}
      <Kinetic>{children}</Kinetic>
    </Link>
  );
}
