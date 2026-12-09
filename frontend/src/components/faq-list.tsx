import { ChevronDown } from "lucide-react";

export type Faq = { q: string; a: string };

/** Native <details> accordion: works without JavaScript and is keyboard accessible. */
export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {items.map((f) => (
        <details key={f.q} className="group px-6 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg font-bold marker:hidden [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown className="h-5 w-5 shrink-0 text-emerald transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
