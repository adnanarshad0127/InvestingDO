import Link from "next/link";
import { Activity, Layers, ListChecks } from "lucide-react";
import { PathHeroProgress, PathTimeline, type TrackerItem } from "@/components/academy/path/path-tracker";
import { JsonLd } from "@/components/json-ld";
import { BannerSlot } from "@/components/banner-slot";
import { PageHero } from "@/components/page-hero";
import { MODULES, PHASES, ROADMAP, getModule } from "@/content/academy/modules";
import { buildDescription, pageMetadata, pageSchema } from "@/lib/seo";
import { BASE_URL, RISK_WARNING } from "@/lib/site-config";

const DESCRIPTION = buildDescription([
  "A free trading academy with short swipeable slides, live charts and a checkpoint in every module.",
  `${MODULES.length} of ${ROADMAP.length} modules are open now.`,
  "Free to read.",
]);
export const metadata = pageMetadata({ title: "Free Trading Academy: Short Slide Lessons", description: DESCRIPTION, path: "/academy" });

const FEATURES = [
  { icon: Layers, title: "Slides, not walls of text", text: "Each module is a few short slides with one idea each. Swipe or use the arrow keys." },
  { icon: Activity, title: "Live tools inside the lesson", text: "Order books, candle builders and real charts sit next to the idea they explain." },
  { icon: ListChecks, title: "A checkpoint in every module", text: "Three questions. Two right answers and the module is marked done." },
];

export default function AcademyPage() {
  const items: TrackerItem[] = ROADMAP.map((r) => {
    const m = getModule(r.id);
    return { ...r, ready: !!m, slides: m?.slides.length ?? 0, minutes: m?.minutes ?? 0, cover: m?.cover ?? null };
  });
  const ready = items.filter((i) => i.ready);

  return (
    <>
      <JsonLd
        data={pageSchema({
          type: "CollectionPage",
          name: "Trading academy",
          description: DESCRIPTION,
          path: "/academy",
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Academy", path: "/academy" },
          ],
          extra: [
            {
              "@type": "ItemList",
              itemListElement: ready.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.title, url: `${BASE_URL}/academy/${m.id}` })),
            },
          ],
        })}
      />
      <PageHero
        crumb="Academy"
        eyebrow="Trading academy"
        title="From your first chart to a daily trading plan"
        lede="Twelve short modules in three phases. Start at the beginning or open the one you need. Free, with no account to make."
      >
        <PathHeroProgress items={items} />
      </PageHero>

      {/* Advertising: one strip under the introduction; none inside the lessons (config/banners.ts, slot "academy-wide"). */}
      <BannerSlot name="academy-wide" band="bg-sage" />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-[900px] px-5">
          <ul className="grid gap-4 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-2xl bg-sage p-5">
                <f.icon className="h-6 w-6 text-emerald-dark" aria-hidden="true" />
                <p className="mt-3 font-display text-base font-bold">{f.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{f.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16">
            <PathTimeline items={items} phases={PHASES} />
          </div>

          <p className="mt-14 rounded-2xl bg-sage p-5 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Education, not advice.</strong> {RISK_WARNING} Examples use illustrative numbers and are not live prices or recommendations.
          </p>
          <p className="mt-6 text-center text-sm text-muted">
            Prefer long-form reading? The{" "}
            <Link href="/learn#roadmap" className="font-semibold text-emerald-dark underline underline-offset-4">
              five written chapters
            </Link>{" "}
            are still here.
          </p>
        </div>
      </section>
    </>
  );
}
