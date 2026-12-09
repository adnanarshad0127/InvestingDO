import { PageHero } from "@/components/page-hero";
import { ProseSection } from "@/components/prose-section";
import { pageMetadata } from "@/lib/seo";
import { AFFILIATE_DISCLOSURE, RISK_WARNING } from "@/lib/site-config";

export const metadata = pageMetadata({
  title: "Risk and affiliate disclosure",
  description: "How this site earns money, and the risks of trading forex and CFDs.",
  path: "/disclosure",
});

// NOTE FOR THE OWNER: this is plain-language starter text. Have it reviewed against the rules
// that apply where you operate before launch (financial promotions rules differ by country).
export default function DisclosurePage() {
  return (
    <>
      <PageHero
        crumb="Disclosure"
        eyebrow="Transparency"
        title="Risk and affiliate disclosure"
        lede="How this site earns money, and what you should know before you trade."
      />
      <section className="bg-white py-20">
        <div className="mx-auto max-w-[800px] px-5">
          <ProseSection id="affiliate" title="Affiliate disclosure">
            <p>{AFFILIATE_DISCLOSURE}</p>
            <p>When a broker or offer is described on this site, the description is based on what the provider publishes. We state where a figure is a sample or an estimate.</p>
          </ProseSection>
          <ProseSection id="risk" title="Risk warning">
            <p>{RISK_WARNING}</p>
            <p>
              Contracts for difference (CFDs) and forex are leveraged products. Leverage magnifies losses as well as gains, and you can lose more than you deposit with some providers.
              Past performance does not indicate future results.
            </p>
          </ProseSection>
          <ProseSection id="advice" title="Not financial advice">
            <p>
              Everything on this site is general information and education. It does not take your objectives, finances or circumstances into account, and it is not
              financial, investment or tax advice. Consider speaking to an independent adviser before you trade.
            </p>
          </ProseSection>
          <ProseSection id="accuracy" title="Check the source">
            <p>Broker terms, fees, bonuses and regulation change often. Always confirm the current details on the provider&apos;s own website and with the relevant regulator before you open an account or deposit money.</p>
          </ProseSection>
        </div>
      </section>
    </>
  );
}
