import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { ProseSection } from "@/components/prose-section";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site-config";

const TITLE = "Privacy Policy: What Data We Collect and Why";
const DESCRIPTION = "What personal data this website collects, why, who sees it, how long it is kept and how to ask for it to be deleted, written in plain language.";
export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/privacy" });

// NOTE FOR THE OWNER: this is plain-language STARTER text that describes what the code in this project does. It is not legal advice.
// Before launch: have a lawyer review it for the countries you target (for example GDPR in the EU/UK), add your business name and
// contact details, and update it if you add analytics, advertising, email newsletters or other services.
export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={pageSchema({ name: "Privacy policy", description: DESCRIPTION, path: "/privacy", crumbs: [{ name: "Home", path: "/" }, { name: "Privacy policy", path: "/privacy" }] })} />
      <PageHero crumb="Privacy" eyebrow="Legal" title="Privacy policy" lede={`What ${SITE_NAME} collects about you, and what we do with it.`} />
      <section className="bg-white py-20">
        <div className="mx-auto max-w-[800px] px-5">
          <ProseSection title="What we collect">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-ink">Member accounts:</strong> your email address and a password. The password is stored only as a salted hash, never in plain text. We also store the date you joined, your last login, and the page or link you came from, if there was one.
              </li>
              <li>
                <strong className="text-ink">Agent requests:</strong> what you type into the form: name, the ways to reach you (phone, WhatsApp, Telegram, email), country, and, if you choose to give them, date of birth, gender, interests and a message. We also store when you sent it, which page it came from, and that you confirmed you are 18 or older and agreed to be contacted.
              </li>
              <li>
                <strong className="text-ink">Clicks on Apply buttons:</strong> we count each click against the broker and the button it came from. No personal data is stored with the count.
              </li>
              <li>
                <strong className="text-ink">Your browser:</strong> academy progress (which lessons you marked as read and quiz scores) is saved in your own browser and never sent to us.
              </li>
            </ul>
          </ProseSection>
          <ProseSection title="Why we use it">
            <ul className="list-disc space-y-2 pl-5">
              <li>To run your account and let you into member tools.</li>
              <li>To contact you in the way you asked, about the request you sent.</li>
              <li>To understand which pages and offers are useful, and to be paid correctly by partners for visitors we send.</li>
              <li>To keep the site secure and to stop abuse, such as automated sign-ups.</li>
            </ul>
          </ProseSection>
          <ProseSection title="Who sees it">
            <p>
              Agent requests are seen by the site owner and by the agents who contact you. They may be copied to a private spreadsheet that the owner controls so agents can follow them up. We do not sell your data.
            </p>
            <p>
              When you click Apply, you leave this site and the broker&apos;s own privacy policy applies to anything you give them. We do not receive what you enter on their site.
            </p>
            <p>
              Charts, quotes and the economic calendar are embedded from TradingView. When a page with one of them loads, your browser connects to TradingView, which can set its own cookies and collects data as described in its own policy.
            </p>
          </ProseSection>
          <ProseSection title="Cookies and storage">
            <p>
              We set one cookie, a login cookie, only if you log in or create an account. It keeps you signed in and is needed for member areas to work. The site uses your browser&apos;s local storage only for the academy progress described above. If you add analytics or advertising later, this section must be updated and a consent banner may be required.
            </p>
          </ProseSection>
          <ProseSection title="How long we keep it">
            <p>
              Accounts are kept until you ask us to delete them. Agent requests are kept only as long as needed to deal with your request and to meet any legal duty. Ask us to delete yours at any time.
            </p>
          </ProseSection>
          <ProseSection title="Your choices">
            <p>
              You can ask to see, correct or delete the data we hold about you, and withdraw your consent to be contacted, by using the contact page. Depending on where you live, you may have further rights, including the right to complain to your data protection authority.
            </p>
          </ProseSection>
          <ProseSection title="Children">
            <p>This site is for people aged 18 or over. We do not knowingly collect data from anyone younger.</p>
          </ProseSection>
        </div>
      </section>
    </>
  );
}
