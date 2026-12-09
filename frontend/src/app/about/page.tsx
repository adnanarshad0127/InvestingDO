import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { ProseSection } from "@/components/prose-section";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { AFFILIATE_DISCLOSURE, SITE_NAME } from "@/lib/site-config";

const DESCRIPTION = "What this site does, how brokers are compared and how it earns money, explained in plain words, so you know how to read our reviews and offers.";
export const metadata = pageMetadata({ title: `About ${SITE_NAME}: Free Trading Education`, description: DESCRIPTION, path: "/about" });

// NOTE FOR THE OWNER: starter text. Add real details about who runs the site (name, location, how to reach you)
// only when they are true, and have the page reviewed against the rules where you operate.
export default function AboutPage() {
  return (
    <>
      <JsonLd data={pageSchema({ type: "AboutPage", name: "About us", description: DESCRIPTION, path: "/about", crumbs: [{ name: "Home", path: "/" }, { name: "About", path: "/about" }] })} />
      <PageHero crumb="About" eyebrow="Who we are" title={`About ${SITE_NAME}`} lede="A free place to learn how trading works, compare brokers on the same terms and read bonus offers properly." />
      <section className="bg-white py-20">
        <div className="mx-auto max-w-[800px] px-5">
          <ProseSection title="What this site does">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-ink">Education.</strong> A free <Link href="/learn" className="font-semibold text-emerald-dark underline">five-chapter course</Link> that goes from currency pairs and pips to risk management and choosing a broker.
              </li>
              <li>
                <strong className="text-ink">Broker comparison.</strong> <Link href="/brokers" className="font-semibold text-emerald-dark underline">Side-by-side tables and reviews</Link> showing regulation, costs, deposits and platforms.
              </li>
              <li>
                <strong className="text-ink">Bonuses.</strong> <Link href="/bonuses" className="font-semibold text-emerald-dark underline">Sign-up offers</Link> listed with their terms up front, so you can see what they ask of you before you accept.
              </li>
            </ul>
          </ProseSection>
          <ProseSection id="how-we-earn" title="How this site earns money">
            <p>{AFFILIATE_DISCLOSURE}</p>
            <p>
              Brokers marked <em>Featured partner</em> are ones we have a commercial arrangement with, and they are shown first by default. That is a business relationship and not a judgement of quality, so
              please use the sort options and read the costs and regulation yourself. See also our <Link href="/disclosure" className="font-semibold text-emerald-dark underline">risk and affiliate disclosure</Link>.
            </p>
          </ProseSection>
          <ProseSection title="How we try to be fair">
            <ul className="list-disc space-y-2 pl-5">
              <li>Facts about a broker, such as fees, regulators and minimum deposits, come from the broker&apos;s own published information and are shown with the date they were last checked.</li>
              <li>Where a figure is an example, a sample or an estimate, it is labelled as one.</li>
              <li>We list the same details for every broker, so tables can be compared line by line. Read <Link href="/brokers#how-we-compare" className="font-semibold text-emerald-dark underline">how we compare</Link> for the criteria.</li>
              <li>If you find something out of date, tell us through the <Link href="/contact" className="font-semibold text-emerald-dark underline">contact page</Link>.</li>
            </ul>
          </ProseSection>
          <ProseSection title="What we are not">
            <p>
              We are not a broker and we do not hold your money. We do not give personal financial advice, and nothing on this site is a recommendation to buy or sell anything. Trading leveraged products such as CFDs
              carries a high risk of losing money.
            </p>
          </ProseSection>
        </div>
      </section>
    </>
  );
}
