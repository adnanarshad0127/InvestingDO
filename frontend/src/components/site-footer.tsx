import Link from "next/link";
import { Logo } from "./logo";
import { ButtonLink } from "./button-link";
import { SocialChannels } from "./social-channels";
import { AFFILIATE_DISCLOSURE, CONTACT_EMAIL, RISK_WARNING, SITE_TAGLINE } from "@/lib/site-config";

const explore = [
  { label: "Home", href: "/" },
  { label: "Compare brokers", href: "/brokers" },
  { label: "Bonuses", href: "/bonuses" },
  { label: "Learn to trade", href: "/learn" },
  { label: "Stocks, ETFs and futures", href: "/stocks" },
  { label: "Currencies", href: "/currencies" },
  { label: "Crypto", href: "/crypto" },
  { label: "Market news", href: "/news" },
  { label: "Talk to an agent", href: "/agent?source=footer" },
];

const learn = [
  { label: "Trading academy", href: "/academy" },
  { label: "Learning roadmap", href: "/learn#roadmap" },
  { label: "Basics of trading", href: "/learn/basics" },
  { label: "Risk management", href: "/learn/risk" },
  { label: "How we compare brokers", href: "/brokers#how-we-compare" },
  { label: "Broker FAQ", href: "/brokers#faq" },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="forest-gradient relative overflow-hidden text-white">
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1170px] px-5 pt-20">
        {/* Call-to-action band */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 pb-14 lg:flex-row lg:items-center">
          <h2 className="max-w-xl text-balance text-4xl font-extrabold leading-tight sm:text-5xl">
            Start with the free <span className="text-emerald">learning roadmap</span>
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href="/learn" variant="white">
              Start learning
            </ButtonLink>
            <SocialChannels />
          </div>
        </div>

        {/* Columns */}
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo tone="dark" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/65">{SITE_TAGLINE}</p>
          </div>
          <FooterColumn title="Explore" links={explore} />
          <FooterColumn title="Learn" links={learn} />
          <FooterColumn
            title="Company"
            links={[
              { label: "About us", href: "/about" },
              { label: "Contact", href: "/contact" },
              { label: "Risk & affiliate disclosure", href: "/disclosure" },
              { label: "Terms of use", href: "/terms" },
              { label: "Privacy policy", href: "/privacy" },
            ]}
          />
        </div>

        {/* Required notices */}
        <div className="space-y-3 border-t border-white/10 py-8 text-xs leading-relaxed text-white/60">
          <p>
            <strong className="text-white/85">Risk warning:</strong> {RISK_WARNING}
          </p>
          <p>
            <strong className="text-white/85">Affiliate disclosure:</strong> {AFFILIATE_DISCLOSURE}
          </p>
          <p>The information on this site is general education and is not financial advice.</p>
          <p className="pt-2 text-white/60">
            &copy; {year} All rights reserved.
            {CONTACT_EMAIL && (
              <>
                {" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-emerald">
                  {CONTACT_EMAIL}
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-5 text-lg font-bold">{title}</h3>
      <ul className="space-y-3" data-fx="stagger">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="fx-flink text-sm text-white/65 hover:text-emerald">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
