import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ApplyButton } from "@/components/apply-button";
import { BrokerLogo } from "@/components/broker-logo";
import { Stars } from "@/components/broker-card";
import { BrokerPicker } from "@/components/broker-picker";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { SampleBadge } from "@/components/sample-badge";
import { getBrokersSafe, type Broker } from "@/lib/api";
import { costRows, findPair, overviewRows, pairSlug } from "@/lib/broker-format";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { AFFILIATE_DISCLOSURE, RISK_WARNING } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** The two brokers in this URL, in either order. Returns null when the pair does not exist. */
async function resolve(pair: string): Promise<{ a: Broker; b: Broker; brokers: Broker[] } | null> {
  const { brokers } = await getBrokersSafe();
  const found = findPair(brokers, pair);
  return found ? { a: found[0], b: found[1], brokers } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }): Promise<Metadata> {
  const { pair } = await params;
  const r = await resolve(pair);
  if (!r) return { title: "Comparison not found", robots: { index: false } };
  const canonical = pairSlug(r.a.slug, r.b.slug);
  return pageMetadata({
    title: `${r.a.name} vs ${r.b.name}`,
    description: `${r.a.name} vs ${r.b.name}: compare costs, minimum deposit, leverage, regulation, platforms and withdrawals side by side.`,
    path: `/brokers/compare/${canonical}`,
    noindex: r.a.is_sample || r.b.is_sample,
  });
}

function Cell({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return <td className={cn("px-5 py-4 align-top", strong && "font-semibold text-ink")}>{children}</td>;
}

export default async function PairPage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const r = await resolve(pair);
  if (!r) notFound();
  const canonical = pairSlug(r.a.slug, r.b.slug);
  // b-vs-a and a-vs-b are the same comparison: send everyone to the alphabetical URL.
  if (pair !== canonical) permanentRedirect(`/brokers/compare/${canonical}`);

  const { a, b } = r;
  const groups = [
    { title: "Overview", ra: overviewRows(a), rb: overviewRows(b) },
    { title: "Costs", ra: costRows(a), rb: costRows(b) },
  ];
  const TITLE = `${a.name} vs ${b.name}`;

  return (
    <>
      <JsonLd
        data={pageSchema({
          name: TITLE,
          description: `Side-by-side comparison of ${a.name} and ${b.name}.`,
          path: `/brokers/compare/${canonical}`,
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Brokers", path: "/brokers" },
            { name: "Compare", path: "/brokers/compare" },
            { name: TITLE, path: `/brokers/compare/${canonical}` },
          ],
        })}
      />
      <PageHero crumb={TITLE} eyebrow="Broker comparison" title={TITLE} lede="Costs, regulation, platforms and deposits for both brokers on one page.">
        {(a.is_sample || b.is_sample) && <SampleBadge />}
      </PageHero>
      <section className="bg-sage py-16">
        <div className="mx-auto max-w-[1000px] space-y-10 px-5">
          <div className="relative overflow-x-auto rounded-2xl border border-line bg-white shadow-soft">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-forest text-white">
                  <th scope="col" className="w-[26%] px-5 py-5 text-xs font-bold uppercase tracking-widest text-emerald">
                    Feature
                  </th>
                  {[a, b].map((x) => (
                    <th key={x.slug} scope="col" className="px-5 py-5">
                      <span className="flex items-center gap-3">
                        <BrokerLogo name={x.name} slug={x.slug} src={x.logo_path || undefined} size="sm" />
                        <Link href={`/brokers/${x.slug}`} className="font-display text-base font-bold hover:text-emerald">
                          {x.name}
                        </Link>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white">
                  <th scope="row" className="px-5 py-4 font-medium text-muted">
                    Rating
                  </th>
                  {[a, b].map((x) => (
                    <Cell key={x.slug}>{x.rating !== null ? <Stars rating={x.rating} /> : "-"}</Cell>
                  ))}
                </tr>
              </tbody>
              {groups.map((g) => (
                <tbody key={g.title}>
                  <tr className="bg-sage-deep">
                    <th colSpan={3} scope="colgroup" className="px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-forest-soft">
                      {g.title}
                    </th>
                  </tr>
                  {g.ra.map((row, i) => (
                    <tr key={row.label} className={i % 2 ? "bg-sage/60" : "bg-white"}>
                      <th scope="row" className="px-5 py-4 font-medium text-muted">
                        {row.label}
                      </th>
                      <Cell strong>{row.value}</Cell>
                      <Cell strong>{g.rb[i].value}</Cell>
                    </tr>
                  ))}
                </tbody>
              ))}
              <tbody>
                <tr className="bg-white">
                  <th scope="row" className="px-5 py-5 font-medium text-muted">
                    Open an account
                  </th>
                  {[a, b].map((x) => (
                    <Cell key={x.slug}>
                      {x.apply_available ? (
                        <ApplyButton slug={x.slug} name={x.name} source="compare">
                          Open account
                        </ApplyButton>
                      ) : (
                        <span className="text-muted">Link coming soon</span>
                      )}
                    </Cell>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h2 className="mb-4 font-display text-xl font-bold">Compare different brokers</h2>
            <BrokerPicker brokers={r.brokers} first={a.slug} second={b.slug} />
          </div>

          <div className="space-y-3 text-xs leading-relaxed text-muted">
            <p>
              <strong className="text-ink">Affiliate disclosure:</strong> {AFFILIATE_DISCLOSURE}
            </p>
            <p>
              <strong className="text-ink">Risk warning:</strong> {RISK_WARNING}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
