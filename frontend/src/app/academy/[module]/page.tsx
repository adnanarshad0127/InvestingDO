import { splitWords } from "@/components/fx-split";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { ModuleViewer } from "@/components/academy/path/module-viewer";
import { JsonLd } from "@/components/json-ld";
import { MODULES, getModule, phaseOf, ROADMAP } from "@/content/academy/modules";
import { buildDescription, pageMetadata, pageSchema, pickTitle } from "@/lib/seo";
import { RISK_WARNING } from "@/lib/site-config";

export const dynamicParams = false;
export const generateStaticParams = () => MODULES.map((m) => ({ module: m.id }));

type Props = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: Props) {
  const m = getModule((await params).module);
  if (!m) return {};
  return pageMetadata({
    title: pickTitle([`${m.title}: Free Academy Module ${m.number}`, `${m.title}: Academy Module ${m.number}`, `${m.title}: Module ${m.number}`]),
    description: buildDescription([m.goal, "Short slides, a live tool and a three-question checkpoint.", "Free to read."]),
    path: `/academy/${m.id}`,
  });
}

const LEVEL = { beginner: "Beginner", intermediate: "Intermediate", professional: "Professional" } as const;

export default async function ModulePage({ params }: Props) {
  const { module: id } = await params;
  const mod = getModule(id);
  if (!mod) notFound();

  const index = MODULES.findIndex((m) => m.id === mod.id);
  const prev = MODULES[index - 1];
  const nextMod = MODULES[index + 1];
  const phase = phaseOf(ROADMAP.find((r) => r.id === mod.id)!.phase);
  const next = nextMod ? { href: `/academy/${nextMod.id}`, label: `Next: Module ${nextMod.number}` } : null;

  return (
    <>
      <JsonLd
        data={pageSchema({
          name: `${mod.title}: academy module ${mod.number}`,
          description: mod.goal,
          path: `/academy/${mod.id}`,
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Academy", path: "/academy" },
            { name: mod.title, path: `/academy/${mod.id}` },
          ],
          main: {
            "@type": ["WebPage", "LearningResource"],
            learningResourceType: "Course module",
            educationalLevel: LEVEL[mod.level],
            inLanguage: "en",
            timeRequired: `PT${mod.minutes}M`,
            teaches: mod.slides.map((s) => s.title),
          },
        })}
      />

      <section className="forest-gradient dot-grid relative overflow-hidden">
        <div className="relative mx-auto max-w-[1170px] px-5 pb-10 pt-10 sm:pb-12 sm:pt-14">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-white/60">
            <Link href="/" className="hover:text-emerald">Home</Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <Link href="/academy" className="hover:text-emerald">Academy</Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span className="text-white/90">Module {mod.number}</span>
          </nav>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald">
            Phase {phase.n} · {phase.label} · Module {mod.number} of {ROADMAP.length}
          </p>
          <h1 data-fx="words-load" className="mt-2 font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            {splitWords(mod.title)}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/80">{mod.goal}</p>
        </div>
      </section>

      <div className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-[1100px] px-5">
          <ModuleViewer mod={mod} next={next} />

          <details className="mt-10 rounded-2xl border border-line">
            <summary className="cursor-pointer px-5 py-4 text-sm font-bold">Prefer to read? Show this module as plain text</summary>
            <div className="space-y-8 border-t border-line px-5 py-6">
              {mod.slides.map((s, i) => (
                <article key={s.id}>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-dark">Slide {i + 1}</p>
                  <h2 className="mt-1 font-display text-xl font-bold">{s.title}</h2>
                  <p className="mt-2 font-semibold">{s.anchor}</p>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
                    {s.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  {s.verify && (
                    <p className="mt-3 text-sm text-muted">
                      <strong className="text-ink">Check this yourself: </strong>
                      {s.verify}
                    </p>
                  )}
                  <p className="mt-3 text-sm text-muted">
                    <strong className="text-ink">Try this: </strong>
                    {s.nudge}
                  </p>
                </article>
              ))}
            </div>
          </details>

          <p className="mt-10 rounded-2xl bg-sage p-5 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Education, not advice.</strong> {RISK_WARNING} Examples use illustrative numbers and are not live prices or recommendations.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            {prev ? (
              <Link href={`/academy/${prev.id}`} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm font-bold hover:border-emerald">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Module {prev.number}: {prev.title}
              </Link>
            ) : (
              <Link href="/academy" className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm font-bold hover:border-emerald">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All modules
              </Link>
            )}
            {nextMod ? (
              <Link href={`/academy/${nextMod.id}`} className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3.5 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white">
                Module {nextMod.number}: {nextMod.title} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link href="/academy" className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3.5 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white">
                Back to the academy path <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
