import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { SectionHeading } from "./section-heading";

type Props = {
  eyebrow: string;
  title: ReactNode;
  lede: ReactNode;
  crumb: string;
  children?: ReactNode;
};

/** Compact dark banner used at the top of every inner page. */
export function PageHero({ eyebrow, title, lede, crumb, children }: Props) {
  return (
    <section className="forest-gradient dot-grid relative overflow-hidden">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald/10 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1170px] px-5 pb-20 pt-14 sm:pb-24 sm:pt-20">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1.5 text-sm text-white/60">
          <Link href="/" className="hover:text-emerald">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <span className="text-white/90">{crumb}</span>
        </nav>
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} lede={lede} align="left" tone="dark" />
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
