import { CalendarClock, Globe2, Repeat2, UserCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { BannerSlot } from "@/components/banner-slot";
import { SideAdZone } from "@/components/side-ads";
import { SectionHeading } from "@/components/section-heading";
import { BonusBoard } from "@/components/bonus-board";
import { Reveal } from "@/components/reveal";
import { SampleBadge } from "@/components/sample-badge";
import { JsonLd } from "@/components/json-ld";
import { getBonusesSafe, getBrokersSafe } from "@/lib/api";
import { formatDate } from "@/lib/broker-format";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { AFFILIATE_DISCLOSURE } from "@/lib/site-config";

// Offers come from the database (cached 5 minutes; edit them at /admin/bonuses).
export const dynamic = "force-dynamic";

const TITLE = "Broker bonuses and promotions";
const DESCRIPTION = "Broker deposit bonuses, welcome offers, cashback and referral rewards, read from each broker's own site and listed next to the conditions you need to know before claiming.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/bonuses" });

const readingGuide = [
  { icon: Repeat2, title: "Trading-volume requirements", text: "Many bonuses must be traded a set number of lots before you can withdraw them or the profits they generate." },
  { icon: UserCheck, title: "Who can claim", text: "Offers are often limited to new clients, to certain account types or to certain countries." },
  { icon: CalendarClock, title: "Time limits", text: "Some offers expire, and some bonus credit is removed if you do not meet the conditions in time." },
  { icon: Globe2, title: "Local rules", text: "In some jurisdictions regulators restrict or ban CFD bonuses, so an offer may not be available where you live." },
];

export default async function BonusesPage() {
  const [{ bonuses, error }, { brokers }] = await Promise.all([getBonusesSafe(), getBrokersSafe()]);
  const anySample = bonuses.some((b) => b.is_sample);
  // Brokers with no offer on this page: said plainly, so a missing offer is not mistaken for "this broker has none".
  const withOffers = new Set(bonuses.map((b) => b.broker_slug));
  const without = brokers.filter((b) => !b.is_sample && !withOffers.has(b.slug));
  const brokerCount = withOffers.size;
  const latest = bonuses.map((b) => b.last_verified_on).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
  return (
    <>
      <JsonLd
        data={pageSchema({
          type: "CollectionPage",
          name: TITLE,
          description: DESCRIPTION,
          path: "/bonuses",
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Bonuses", path: "/bonuses" },
          ],
        })}
      />
      <PageHero
        crumb="Bonuses"
        eyebrow="Bonuses & promotions"
        title="Sign-up bonuses, with the small print up front"
        lede="Each offer was read from the broker's own site and is listed next to the conditions attached to it, with the date we checked it. Read them before you claim, because the headline is rarely the whole story."
      >
        {anySample && (
          <p className="flex max-w-2xl flex-wrap items-center gap-3 rounded-xl border border-gold/40 bg-gold/10 px-5 py-4 text-sm text-white/85">
            <SampleBadge />
            Offers marked as sample are placeholders for layout. They are replaced with real offers, each with the date it was last checked.
          </p>
        )}
      </PageHero>

      {/* Advertising: a strip above the offers (config/banners.ts, slot "bonuses-wide"). */}
      <BannerSlot name="bonuses-wide" band="bg-white" />

      <SideAdZone startAt={0}>
        <section className="bg-sage py-12 sm:py-14">
          <div className="mx-auto max-w-[1170px] px-5">
            {error ? (
              <p role="alert" className="rounded-2xl border border-dashed border-sage-deep bg-white p-10 text-center text-muted">
                The offers are temporarily unavailable. Please try again in a minute.
              </p>
            ) : (
              <BonusBoard bonuses={bonuses} />
            )}
            {!error && bonuses.length > 0 && (
              <div className="mt-8 max-w-3xl space-y-2 text-sm leading-relaxed text-muted">
                <p>
                  <strong className="text-ink">How we list offers.</strong> {bonuses.length} {bonuses.length === 1 ? "offer" : "offers"} from {brokerCount} {brokerCount === 1 ? "broker" : "brokers"}
                  {latest ? <>, last checked {formatDate(latest)}</> : null}. Each one links to the page it came from. Offers change often and many are limited by country, so confirm the terms
                  on the broker&apos;s site before you deposit. An offer drops off this page by itself once its end date passes.
                </p>
                {without.length > 0 && (
                  <p>
                    <strong className="text-ink">No offer listed yet:</strong> {without.map((b) => b.name).join(", ")}. We list an offer only after reading it on the broker&apos;s own site,
                    so a missing broker here does not mean it has no promotions.
                  </p>
                )}
              </div>
            )}
            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
              <strong className="text-ink">Affiliate disclosure:</strong> {AFFILIATE_DISCLOSURE}
            </p>
          </div>
        </section>
      </SideAdZone>

      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-[1170px] px-5">
          <Reveal>
            <SectionHeading eyebrow="Before you claim" title="How to read a bonus offer" lede="Four things to check on every offer, whoever the broker is." />
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {readingGuide.map((g, i) => {
              const Icon = g.icon;
              return (
                <Reveal key={g.title} delay={i * 0.08}>
                  <div className="h-full rounded-2xl border border-line p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                    <span className="mx-auto grid h-12 w-12 rotate-[8deg] place-items-center rounded-xl border border-emerald bg-sage">
                      <Icon className="h-6 w-6 -rotate-[8deg] text-forest" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-bold">{g.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{g.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
