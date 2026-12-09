import Link from "next/link";
import { Mail, MessageSquareText } from "lucide-react";
import { ContactComposer } from "@/components/contact-composer";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { CHANNEL_URLS, activeChannels } from "@/config/channels";
import { CHANNEL_ICONS } from "@/components/social-channels";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site-config";

const DESCRIPTION = "Ask a question, report a mistake in a review or request that your data be deleted. Choose the channel that suits you; the options are listed on this page.";
export const metadata = pageMetadata({ title: `Contact ${SITE_NAME}: Questions and Requests`, description: DESCRIPTION, path: "/contact" });

export default function ContactPage() {
  const channels = activeChannels();
  return (
    <>
      <JsonLd data={pageSchema({ type: "ContactPage", name: "Contact us", description: DESCRIPTION, path: "/contact", crumbs: [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }] })} />
      <PageHero crumb="Contact" eyebrow="Get in touch" title="Contact us" lede="Questions, corrections and requests about your data are all welcome." />
      <section className="bg-sage py-16">
        <div className="mx-auto max-w-[1170px] space-y-10 px-5">
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <li>
              <Link href="/agent?source=contact" className="flex h-full flex-col rounded-2xl bg-forest p-7 text-white transition-transform hover:-translate-y-1">
                <MessageSquareText className="h-8 w-8 text-emerald" aria-hidden="true" />
                <span className="mt-5 font-display text-xl font-bold">Talk to an agent</span>
                <span className="mt-2 text-sm text-white/70">Leave your details and an agent will contact you about brokers and getting started.</span>
              </Link>
            </li>
            {CONTACT_EMAIL && (
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="flex h-full flex-col rounded-2xl border border-line bg-white p-7 transition-transform hover:-translate-y-1">
                  <Mail className="h-8 w-8 text-emerald" aria-hidden="true" />
                  <span className="mt-5 font-display text-xl font-bold">Email</span>
                  <span className="mt-2 break-all text-sm text-muted">{CONTACT_EMAIL}</span>
                </a>
              </li>
            )}
            {channels.map(({ key, label, href }) => {
              const Icon = CHANNEL_ICONS[key];
              return (
                <li key={key}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col rounded-2xl border border-line bg-white p-7 transition-transform hover:-translate-y-1">
                    <Icon className="h-8 w-8 text-emerald" />
                    <span className="mt-5 font-display text-xl font-bold">{label}</span>
                    <span className="mt-2 text-sm text-muted">Open {label} in a new tab</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <ContactComposer whatsappUrl={CHANNEL_URLS.whatsapp} email={CONTACT_EMAIL} />
          <p className="text-center text-sm text-muted">
            We never ask you to send money to a person or a personal account. To delete your data, write to us with the topic &ldquo;Delete my data&rdquo;, or see the{" "}
            <Link href="/privacy" className="font-semibold text-emerald-dark underline">privacy policy</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
