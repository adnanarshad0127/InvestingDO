import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { ChapterBadge } from "@/components/academy/progress";
import { ACADEMY, readingMinutes } from "@/content/academy";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { Kinetic } from "@/components/fx-text";
import { SectionHeading } from "@/components/section-heading";
import { Reveal } from "@/components/reveal";
import { ButtonLink } from "@/components/button-link";
import { assetIcons } from "@/components/asset-icons";
import { assetClasses } from "@/data/learn";
import { BASE_URL, RISK_WARNING } from "@/lib/site-config";

const DESCRIPTION = "A free five-chapter course in forex and CFD trading: the basics, how markets move, reading charts, risk management and how to choose a broker.";
export const metadata = pageMetadata({ title: "Learn Forex and CFD Trading: Free Course", description: DESCRIPTION, path: "/learn" });

export default function LearnPage() {
  return (
    <>
      <JsonLd
        data={pageSchema({
          type: "CollectionPage",
          name: "Learn to trade",
          description: DESCRIPTION,
          path: "/learn",
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
          ],
          extra: [
            {
              "@type": "ItemList",
              itemListElement: ACADEMY.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.title, url: `${BASE_URL}/learn/${c.id}` })),
            },
          ],
        })}
      />
      <PageHero
        crumb="Learn"
        eyebrow="Trading academy"
        title="Learn to trade, one chapter at a time"
        lede="A free course that starts with what you are actually trading and ends with how to choose a broker. Read in order or jump to what you need. Every chapter has a short quiz."
      />

      <section id="roadmap" className="scroll-mt-24 bg-white py-24">
        <div className="mx-auto max-w-[900px] px-5">
          <Reveal>
            <Link href="/academy" className="group mb-16 flex flex-col gap-5 rounded-2xl bg-forest p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <span>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald">New</span>
                <span className="mt-1 block font-display text-2xl font-extrabold">The 12-module trading academy</span>
                <span className="mt-1 block max-w-lg text-sm text-white/75">Swipeable slides, live tools and a checkpoint in every module. Beginner to professional, in three phases.</span>
              </span>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-emerald px-6 text-sm font-bold text-forest group-hover:bg-white">
                Open the academy <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
          <Reveal>
            <SectionHeading eyebrow="The roadmap" title="Five chapters, beginner to confident" />
          </Reveal>
          <ol className="mt-14 space-y-5">
            {ACADEMY.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.05}>
                <li>
                  <Link
                    href={`/learn/${c.id}`}
                    className="group flex items-start gap-5 rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-lift sm:items-center sm:p-6"
                  >
                    <span className="grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-forest font-display text-lg font-bold text-emerald">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-3">
                        <span className="font-display text-xl">
                          <Kinetic block from={700} to={800} className="fx-fill">
                            {c.title}
                          </Kinetic>
                        </span>
                        <ChapterBadge chapterId={c.id} total={c.lessons.length} />
                      </span>
                      <span className="mt-1 block text-sm text-muted">{c.summary}</span>
                      <span className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> About {readingMinutes(c)} min
                        </span>
                        <span>{c.lessons.length} lessons and a quiz</span>
                      </span>
                      <span className="mt-3 hidden flex-wrap gap-2 sm:flex">
                        {c.lessons.map((l) => (
                          <span key={l.id} className="rounded-full bg-sage px-3 py-1 text-xs text-muted">
                            {l.title}
                          </span>
                        ))}
                      </span>
                    </span>
                    <ArrowRight className="mt-3 h-5 w-5 shrink-0 text-emerald transition-transform group-hover:translate-x-1 sm:mt-0" aria-hidden="true" />
                  </Link>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="markets" className="scroll-mt-24 bg-sage py-24">
        <div className="mx-auto max-w-[1170px] px-5">
          <Reveal>
            <SectionHeading eyebrow="Markets explained" title="What can you trade?" lede="The six asset classes most brokers offer, in a sentence or two each." />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {assetClasses.map((a, i) => {
              const Icon = assetIcons[a.icon];
              return (
                <Reveal key={a.id} delay={(i % 3) * 0.08}>
                  <article className="h-full rounded-2xl border border-sage-deep bg-white p-8 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-forest text-emerald">
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <h3 className="mt-6 font-display text-xl font-bold">{a.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{a.blurb}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
          <p className="mx-auto mt-12 max-w-2xl text-center text-xs leading-relaxed text-muted">{RISK_WARNING}</p>
          <div className="mt-8 text-center">
            <ButtonLink href="/brokers" variant="dark">
              Ready to compare brokers?
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
