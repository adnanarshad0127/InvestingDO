import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { ComparePanel } from "@/components/compare-panel";
import { BrokerDirectory } from "@/components/broker-directory";
import { HowWeRankBrokers } from "@/components/how-we-rank-brokers";
import { ScamWarningSigns } from "@/components/scam-warning-signs";
import { BannerSlot } from "@/components/banner-slot";
import { SideAdZone } from "@/components/side-ads";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { SampleBadge } from "@/components/sample-badge";
import { ButtonLink } from "@/components/button-link";
import { getBrokersSafe } from "@/lib/api";
import { brokerListSchema } from "@/lib/broker-schema";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { AFFILIATE_DISCLOSURE } from "@/lib/site-config";

// Brokers come from the database; the data is cached for an hour and refreshed when an admin saves.
export const dynamic = "force-dynamic";

const TITLE = "Compare Forex and CFD Brokers Side by Side";
const DESCRIPTION = "Compare forex and CFD brokers side by side on costs, regulation, platforms, minimum deposits and bonuses, with the terms shown up front.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/brokers" });

const faqs = [
  { q: "What is a spread?", a: "The spread is the difference between the price you can buy at and the price you can sell at. It is a cost you pay on every trade, so a lower spread means a cheaper trade, all else equal." },
  { q: "What is leverage?", a: "Leverage lets you control a larger position with a smaller deposit. It magnifies gains and losses equally, which is why it can wipe out a deposit quickly. Regulators limit the leverage available to retail clients in many regions." },
  { q: "Are CFDs safe?", a: "CFDs are leveraged products and a large share of retail accounts lose money. Many regulators require brokers to publish the percentage of retail accounts that lose money, so look for that figure before you open an account." },
  { q: "Does a regulated broker mean no risk?", a: "No. Regulation reduces some risks, such as misuse of client money, but it does not protect you from trading losses." },
  { q: "How do you make money?", a: AFFILIATE_DISCLOSURE },
];

export default async function BrokersPage() {
  const { brokers, error } = await getBrokersSafe();
  const anySample = brokers.some((b) => b.is_sample);

  return (
    <>
      <JsonLd
        data={pageSchema({
          type: "CollectionPage",
          name: TITLE,
          description: DESCRIPTION,
          path: "/brokers",
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Brokers", path: "/brokers" },
          ],
          extra: brokers.length ? [brokerListSchema(brokers)] : [],
        })}
      />
      <PageHero
        crumb="Brokers"
        eyebrow="Broker comparison"
        title="Compare brokers side by side"
        lede="Costs, regulation, platforms and deposit options in one place, so you can see the differences before you open an account."
      >
        {anySample && (
          <p className="flex max-w-2xl flex-wrap items-center gap-3 rounded-xl border border-gold/40 bg-gold/10 px-5 py-4 text-sm text-white/85">
            <SampleBadge />
            Brokers marked as sample are placeholders for layout. They are replaced with verified data as real brokers are added.
          </p>
        )}
      </PageHero>

      <SideAdZone startAt={1}>
        <section id="directory" className="scroll-mt-24 bg-sage py-20">
          <div className="mx-auto max-w-[1170px] px-5">
            <Reveal>
              <SectionHeading align="left" eyebrow="All brokers" title="Find a broker that fits" className="mb-10" />
            </Reveal>
            {error ? (
              <p role="alert" className="rounded-2xl border border-dashed border-sage-deep bg-white p-10 text-center text-muted">
                The broker list is temporarily unavailable. Please try again in a minute.
              </p>
            ) : brokers.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-sage-deep bg-white p-10 text-center text-muted">Brokers will be listed here soon.</p>
            ) : (
              <BrokerDirectory brokers={brokers} />
            )}
            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted">
              <strong className="text-ink">Affiliate disclosure:</strong> {AFFILIATE_DISCLOSURE}
            </p>
          </div>
        </section>
      </SideAdZone>

      <BannerSlot name="brokers-wide" />

      {brokers.length > 0 && (
        <section id="compare" className="scroll-mt-24 bg-white py-20">
          <div className="mx-auto max-w-[1170px] space-y-16 px-5">
            <Reveal>
              <SectionHeading align="left" eyebrow="Side by side" title="Compare costs and features" />
            </Reveal>
            <Reveal>
              <ComparePanel brokers={brokers} />
            </Reveal>
            <div className="text-center">
              <ButtonLink href="/brokers/compare" variant="dark">
                Compare any two brokers
              </ButtonLink>
            </div>
          </div>
        </section>
      )}

      <HowWeRankBrokers />
      <ScamWarningSigns />

      <section id="faq" className="scroll-mt-24 bg-sage py-24">
        <div className="mx-auto max-w-[900px] px-5">
          <Reveal>
            <SectionHeading eyebrow="Broker FAQ" title="Questions people ask first" />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-12">
              <FaqList items={faqs} />
            </div>
          </Reveal>
          <div className="mt-10 text-center">
            <ButtonLink href="/learn" variant="dark">
              Learn the basics first
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
