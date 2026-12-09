import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/button-link";
import { NOINDEX_ROBOTS } from "@/lib/seo";

// A missing page must never be listed in search results. (The server also answers with status 404.)
export const metadata: Metadata = { title: "Page not found", robots: NOINDEX_ROBOTS };

const USEFUL_LINKS = [
  { href: "/brokers", label: "Compare brokers" },
  { href: "/bonuses", label: "Broker bonuses" },
  { href: "/learn", label: "Learn to trade" },
  { href: "/academy", label: "Trading academy" },
  { href: "/contact", label: "Contact us" },
];

export default function NotFound() {
  return (
    <section className="forest-gradient dot-grid">
      <div className="mx-auto flex min-h-[60vh] max-w-[1170px] flex-col items-start justify-center px-5 py-24 text-white">
        <p className="font-display text-8xl font-black text-emerald">404</p>
        <h1 className="mt-4 text-4xl font-extrabold">This page does not exist</h1>
        <p className="mt-3 max-w-md text-white/70">The link may be old, or the page has not been built yet. These pages are a good place to start.</p>
        <div className="mt-8">
          <ButtonLink href="/" variant="solid">
            Back to home
          </ButtonLink>
        </div>
        <nav aria-label="Useful pages" className="mt-8">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {USEFUL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="font-semibold text-white underline-offset-4 hover:text-emerald hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
