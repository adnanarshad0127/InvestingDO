import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, Check, X } from "lucide-react";
import { ApplyButton } from "@/components/apply-button";
import { BannerSlot } from "@/components/banner-slot";
import { BonusRow } from "@/components/bonus-row";
import { BrokerLogo } from "@/components/broker-logo";
import { Stars } from "@/components/broker-card";
import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { SampleBadge } from "@/components/sample-badge";
import { SectionHeading } from "@/components/section-heading";
import { ApiError, getBonusesSafe, getBroker, getBrokers, type Broker } from "@/lib/api";
import { brokerFaq } from "@/lib/broker-faq";
import { costRows, formatDate, overviewRows, pairSlug } from "@/lib/broker-format";
import { brokerSchemaItems } from "@/lib/broker-schema";
import { brokerDescription, brokerTitle } from "@/lib/broker-seo";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { AFFILIATE_DISCLOSURE, RISK_WARNING } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function load(slug: string): Promise<Broker | null> {
  try {
    return await getBroker(slug);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const b = await load(slug).catch(() => null);
  if (!b) return { title: "Broker not found", robots: { index: false } };
  return pageMetadata({
    title: brokerTitle(b.name),
    description: brokerDescription(b),
    path: `/brokers/${b.slug}`,
    noindex: b.is_sample,
    type: "article",
    // Only the date shown on the page ("Last reviewed ...") is ever used. Nothing is invented when it is empty.
    publishedTime: b.reviewed_on,
    modifiedTime: b.reviewed_on,
  });
}

function KeyValueTable({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <h2 className="bg-forest px-6 py-4 font-display text-base font-bold text-white">{title}</h2>
      <dl>
        {rows.map((r, i) => (
          <div key={r.label} className={cn("grid grid-cols-[1.1fr_1fr] gap-4 px-6 py-3.5 text-sm", i % 2 ? "bg-sage/60" : "bg-white")}>
            <dt className="text-muted">{r.label}</dt>
            <dd className="font-medium text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  if (!items.length) return <p className="text-sm text-muted">Not listed.</p>;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((i) => (
        <li key={i} className="rounded-full border border-line bg-white px-4 py-1.5 text-sm text-ink">
          {i}
        </li>
      ))}
    </ul>
  );
}

export default async function BrokerReviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = await load(slug);
  if (!b) notFound();
  const [allBrokers, { bonuses: allBonuses, error: bonusError }] = await Promise.all([getBrokers().catch(() => [] as Broker[]), getBonusesSafe()]);
  const others = allBrokers.filter((x) => x.slug !== b.slug);
  const offers = allBonuses.filter((o) => o.broker_slug === b.slug);
  const faq = brokerFaq(b);
  const reviewed = formatDate(b.reviewed_on);
  const TITLE = `${b.name} review`;

  return (
    <>
      <JsonLd
        data={pageSchema({
          type: "Article",
          name: TITLE,
          description: brokerDescription(b),
          path: `/brokers/${b.slug}`,
          dates: { published: b.reviewed_on, modified: b.reviewed_on },
          authorName: b.reviewer_name || null,
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Brokers", path: "/brokers" },
            { name: b.name, path: `/brokers/${b.slug}` },
          ],
          extra: brokerSchemaItems(b),
        })}
      />
      <PageHero crumb={b.name} eyebrow="Broker review" title={TITLE} lede={b.tagline || "Costs, regulation, platforms and deposits."}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <BrokerLogo name={b.name} slug={b.slug} src={b.logo_path || undefined} size="lg" />
          {b.rating !== null && <Stars rating={b.rating} className="rounded-full bg-white px-4 py-2" />}
          {b.is_partner && <span className="rounded-full border border-gold/60 bg-gold/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-gold">Featured partner</span>}
          {b.is_sample && <SampleBadge />}
          {offers.length > 0 && (
            <a href="#promotions" className="rounded-full border border-emerald/60 bg-emerald/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald hover:bg-emerald/25">
              {offers.length} {offers.length === 1 ? "promotion" : "promotions"}
            </a>
          )}
          {b.apply_available && (
            <ApplyButton slug={b.slug} name={b.name} source="review">
              Open account
            </ApplyButton>
          )}
        </div>
      </PageHero>

      <section className="bg-sage py-16">
        <div className="mx-auto grid max-w-[1170px] gap-12 px-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-14">
            {(b.verdict || b.summary) && (
              <article>
                {b.verdict && (
                  <div className="rounded-2xl border border-emerald/40 bg-white p-8 shadow-soft">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-dark">Our verdict</p>
                    <p className="mt-3 text-lg leading-relaxed text-ink">{b.verdict}</p>
                  </div>
                )}
                {b.summary && (
                  <div className="mt-8 space-y-4 leading-relaxed text-muted">
                    {b.summary.split(/\n{2,}/).map((p) => (
                      <p key={p.slice(0, 40)}>{p}</p>
                    ))}
                  </div>
                )}
              </article>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <KeyValueTable title="At a glance" rows={overviewRows(b)} />
              <KeyValueTable title="Costs and fees" rows={costRows(b)} />
            </div>

            <section id="promotions" aria-label="Current promotions" className="scroll-mt-24">
              <h2 className="font-display text-xl font-bold">{b.name}: current promotions</h2>
              <p className="mb-4 mt-1 text-sm text-muted">What {b.name} offers, read from its own site, with the conditions and the date we checked. Open a row for the details.</p>
              {bonusError ? (
                <p role="alert" className="rounded-2xl border border-dashed border-sage-deep bg-white p-8 text-center text-sm text-muted">
                  The offers are temporarily unavailable. Please try again in a minute.
                </p>
              ) : offers.length > 0 ? (
                <div className="space-y-2.5">
                  {offers.map((o) => (
                    <BonusRow key={o.id} b={o} showBroker={false} defaultOpen={offers.length === 1} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-sage-deep bg-white p-5 text-sm leading-relaxed text-muted">
                  No promotion is listed for {b.name} yet. We list an offer only after reading it on the broker&apos;s own site, so this does not mean there are none: check{" "}
                  {b.website_url ? (
                    <a href={b.website_url} target="_blank" rel="noopener nofollow" className="font-semibold text-emerald-dark underline-offset-4 hover:underline">
                      {b.name}&apos;s site
                    </a>
                  ) : (
                    <>the broker&apos;s site</>
                  )}{" "}
                  for current offers.
                </p>
              )}
              <p className="mt-5 text-sm text-muted">
                Compare every broker&apos;s offers on the{" "}
                <Link href="/bonuses" className="font-semibold text-emerald-dark underline-offset-4 hover:underline">
                  bonuses page
                </Link>
                . Offers are often limited by country, and they change; confirm the terms on the broker&apos;s site before you deposit.
              </p>
            </section>

            {(b.pros.length > 0 || b.cons.length > 0) && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-line bg-white p-7">
                  <h2 className="font-display text-lg font-bold">Strengths</h2>
                  <ul className="mt-4 space-y-3">
                    {b.pros.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-sm text-ink">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-up" aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-line bg-white p-7">
                  <h2 className="font-display text-lg font-bold">Weaknesses</h2>
                  <ul className="mt-4 space-y-3">
                    {b.cons.map((c) => (
                      <li key={c} className="flex items-start gap-3 text-sm text-ink">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-down" aria-hidden="true" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {b.red_flags.length > 0 && (
              <div className="rounded-2xl border border-down/30 bg-white p-7">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                  <AlertTriangle className="h-5 w-5 text-down" aria-hidden="true" />
                  Red flags to know about
                </h2>
                <ul className="mt-4 list-disc space-y-2 pl-6 text-sm text-ink">
                  {b.red_flags.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-8">
              <div>
                <h2 className="font-display text-xl font-bold">Regulation</h2>
                <p className="mb-3 mt-1 text-sm text-muted">Check each licence on the regulator&apos;s own public register before you deposit.</p>
                <Chips items={b.regulators} />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">Platforms and markets</h2>
                <div className="mt-3 space-y-4">
                  <Chips items={b.platforms} />
                  <Chips items={b.instruments} />
                </div>
              </div>
              <div>
                <h2 className="font-display text-xl font-bold">Deposits and withdrawals</h2>
                <div className="mt-3 space-y-4">
                  <Chips items={b.deposit_methods} />
                  <p className="text-sm text-muted">Withdrawals: {b.withdrawal_speed || "not listed"}.</p>
                </div>
              </div>
            </div>

            {faq.length > 0 && (
              <div>
                <SectionHeading align="left" eyebrow="FAQ" title={`${b.name}: common questions`} className="mb-8" />
                <FaqList items={faq} />
              </div>
            )}

            <div className="space-y-3 rounded-2xl bg-white p-6 text-xs leading-relaxed text-muted">
              <p>
                {reviewed ? (
                  <>Last reviewed {reviewed}. </>
                ) : (
                  <>These details are not yet date-checked. Confirm every figure on {b.name}&apos;s own site before you deposit. </>
                )}
                {b.reviewer_name && <>Reviewed by {b.reviewer_name}. </>}
                See{" "}
                <Link href="/brokers#how-we-compare" className="font-semibold text-emerald-dark underline-offset-4 hover:underline">
                  how we compare brokers
                </Link>
                .
              </p>
              <p>
                <strong className="text-ink">Affiliate disclosure:</strong> {AFFILIATE_DISCLOSURE}{" "}
                <Link href="/disclosure" className="font-semibold text-emerald-dark underline-offset-4 hover:underline">
                  Read the full disclosure
                </Link>
                .
              </p>
              <p>
                <strong className="text-ink">Risk warning:</strong> {RISK_WARNING}
              </p>
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {b.apply_available && (
              <div className="rounded-2xl bg-forest p-7 text-white">
                <p className="font-display text-xl font-bold">Ready to open an account?</p>
                <p className="mt-2 text-sm text-white/70">You will go to {b.name}&apos;s own site. Read their terms and risk warning first.</p>
                <ApplyButton slug={b.slug} name={b.name} source="review-side" detail="sidebar" className="mt-5 w-full">
                  Open account
                </ApplyButton>
              </div>
            )}
            <BannerSlot name="review-rectangle" scope={b.slug} />
            {others.length > 0 && (
              <div className="rounded-2xl border border-line bg-white p-6">
                <h2 className="font-display text-lg font-bold">Compare with</h2>
                <ul className="mt-3 space-y-2">
                  {others.slice(0, 6).map((o) => (
                    <li key={o.slug}>
                      <Link href={`/brokers/compare/${pairSlug(b.slug, o.slug)}`} className="text-sm font-semibold text-emerald-dark underline-offset-4 hover:underline">
                        {b.name} vs {o.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                {/* The rest sit in a native <details>: they are in the page's HTML (so every comparison has a normal link
                    pointing to it) and stay out of the way until someone opens the list. */}
                {others.length > 6 && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">More comparisons</summary>
                    <ul className="mt-3 space-y-2">
                      {others.slice(6).map((o) => (
                        <li key={o.slug}>
                          <Link href={`/brokers/compare/${pairSlug(b.slug, o.slug)}`} className="text-sm font-semibold text-emerald-dark underline-offset-4 hover:underline">
                            {b.name} vs {o.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
