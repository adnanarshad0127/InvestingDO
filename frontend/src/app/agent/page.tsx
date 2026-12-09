import { ShieldCheck, UserCheck, Zap } from "lucide-react";
import { AgentRequestForm } from "@/components/agent-request-form";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { SocialChannels } from "@/components/social-channels";
import { CHANNEL_URLS } from "@/config/channels";
import { pageMetadata, pageSchema } from "@/lib/seo";

const TITLE = "Get Matched With a Broker Agent";
const DESCRIPTION = "Tell us what you want to trade and how to reach you, and a real person will follow up to help you choose a broker and get started.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/agent" });

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AgentPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  // ?source= (a button on this site) or ?ref= / ?utm_source= (a link you shared) is saved with the request.
  const source = (first(sp.source) || first(sp.ref) || first(sp.utm_source)).slice(0, 60);

  return (
    <>
      <JsonLd
        data={pageSchema({
          type: "ContactPage",
          name: TITLE,
          description: DESCRIPTION,
          path: "/agent",
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Agent", path: "/agent" },
          ],
        })}
      />
      <PageHero crumb="Agent" eyebrow="Talk to a person" title={TITLE} lede="Not sure which broker or account suits you? Leave your details and an agent will get in touch." />
      <section className="bg-sage py-16">
        <div className="mx-auto grid max-w-[1170px] gap-12 px-5 lg:grid-cols-[1fr_340px]">
          <AgentRequestForm source={source} whatsappUrl={CHANNEL_URLS.whatsapp} />
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl bg-forest p-7 text-white">
              <h2 className="font-display text-xl font-bold">What happens next</h2>
              <ul className="mt-5 space-y-4 text-sm text-white/80">
                {[
                  { icon: UserCheck, text: "An agent reads your request and picks the contact method you chose." },
                  { icon: Zap, text: "They ask what you want to achieve and answer your questions." },
                  { icon: ShieldCheck, text: "You decide. There is no pressure and no cost to talk." },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex gap-3">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-white p-7 text-sm leading-relaxed text-muted">
              <p className="font-semibold text-ink">Stay safe</p>
              <p className="mt-2">We will never ask you to send money to a person or a personal account. If someone does, do not pay and tell us.</p>
            </div>
            <SocialChannels className="[&_a]:bg-forest [&_a]:text-emerald [&_a:hover]:bg-emerald [&_a:hover]:text-forest" />
          </aside>
        </div>
      </section>
    </>
  );
}
