import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { ProseSection } from "@/components/prose-section";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { RISK_WARNING, SITE_NAME } from "@/lib/site-config";

const TITLE = "Terms of Use for This Trading Education Site";
const DESCRIPTION = "The rules for using this website, including accounts, content, third-party links and limits on our responsibility. Read them before you sign up.";
export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/terms" });

// NOTE FOR THE OWNER: this is plain-language STARTER text, not legal advice. Have a qualified lawyer review and adapt it
// for the country where the site is run and the countries it targets before you launch.
export default function TermsPage() {
  return (
    <>
      <JsonLd data={pageSchema({ name: "Terms of use", description: DESCRIPTION, path: "/terms", crumbs: [{ name: "Home", path: "/" }, { name: "Terms of use", path: "/terms" }] })} />
      <PageHero crumb="Terms" eyebrow="Legal" title="Terms of use" lede={`The rules for using ${SITE_NAME}. Please read them before you use the site.`} />
      <section className="bg-white py-20">
        <div className="mx-auto max-w-[800px] px-5">
          <ProseSection title="1. Using the site">
            <p>By using this site you agree to these terms. If you do not agree, please do not use it. You must be 18 or older to create an account, use the agent request form, or use any broker link on this site.</p>
            <p>You are responsible for making sure that trading, and the products and offers shown here, are allowed where you live. Some products are restricted or banned in some countries.</p>
          </ProseSection>
          <ProseSection title="2. Information only, not advice">
            <p>Everything on this site is general information and education. It is not financial, investment, legal or tax advice, and it is not a personal recommendation. {RISK_WARNING}</p>
            <p>Examples, calculators and prices are for illustration. Prices and market data come from third parties, can be delayed or wrong, and must not be relied on to place trades.</p>
          </ProseSection>
          <ProseSection title="3. Brokers, offers and links">
            <p>We are not a broker and we are not a party to any agreement between you and a broker. Broker details, fees and bonuses change often. Always check the provider&apos;s own website and the terms of an offer before you act.</p>
            <p>Some links are affiliate links, which means we may earn a commission. See the risk and affiliate disclosure. We are not responsible for the content or services of other websites.</p>
          </ProseSection>
          <ProseSection title="4. Your account">
            <p>Keep your login details private. You are responsible for what happens under your account. Give accurate details, and do not try to access areas you have not been given access to or to disrupt the site.</p>
            <p>We may suspend or close an account that breaks these terms or is used to abuse the site.</p>
          </ProseSection>
          <ProseSection title="5. Agent requests">
            <p>If you send an agent request, you agree that we may pass your details to the person or team who will contact you, as explained in the privacy policy. You can ask us to delete your request at any time.</p>
          </ProseSection>
          <ProseSection title="6. Our content">
            <p>The text, design and tools on this site belong to the site owner or its licensors. You may read and share links to it, but you may not copy it in bulk, resell it, or present it as your own without permission.</p>
          </ProseSection>
          <ProseSection title="7. Limits on our responsibility">
            <p>The site is provided as it is. We try to keep it accurate and available but do not promise that it is free from errors or interruptions. To the extent the law allows, we are not responsible for losses you suffer from relying on the site, including trading losses.</p>
            <p>Nothing in these terms limits any right you have by law that cannot be limited.</p>
          </ProseSection>
          <ProseSection title="8. Changes and contact">
            <p>We may update these terms. The version on this page is the current one. Use the contact page if you have a question about them.</p>
          </ProseSection>
        </div>
      </section>
    </>
  );
}
