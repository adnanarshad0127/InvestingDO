import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shown on every block that still uses placeholder data. Remove when real data is in. */
export function SampleBadge({ className, label = "Sample data" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-[#8a6a14]",
        className,
      )}
    >
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}
