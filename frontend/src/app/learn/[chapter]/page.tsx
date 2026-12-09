import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { LessonBlocks } from "@/components/academy/lesson-blocks";
import { ChapterProgress, MarkReadButton } from "@/components/academy/progress";
import { Quiz } from "@/components/academy/quiz";
import { ACADEMY, getChapter, readingMinutes } from "@/content/academy";
import { buildDescription, pageMetadata, pageSchema, pickTitle } from "@/lib/seo";
import { RISK_WARNING } from "@/lib/site-config";

export const dynamicParams = false;
export const generateStaticParams = () => ACADEMY.map((c) => ({ chapter: c.id }));

type Props = { params: Promise<{ chapter: string }> };

export async function generateMetadata({ params }: Props) {
  const c = getChapter((await params).chapter);
  if (!c) return {};
  return pageMetadata({
    title: pickTitle([`${c.title}: free trading lesson`, `${c.title}: free lesson`]),
    description: buildDescription([c.description, "Free lesson with a quiz.", "Includes a quiz."]),
    path: `/learn/${c.id}`,
  });
}

export default async function ChapterPage({ params }: Props) {
  const { chapter: id } = await params;
  const chapter = getChapter(id);
  if (!chapter) notFound();

  const index = ACADEMY.findIndex((c) => c.id === chapter.id);
  const prev = ACADEMY[index - 1];
  const next = ACADEMY[index + 1];
  const minutes = readingMinutes(chapter);

  return (
    <>
      <JsonLd
        data={pageSchema({
          name: chapter.title,
          description: chapter.description,
          path: `/learn/${chapter.id}`,
          crumbs: [
            { name: "Home", path: "/" },
            { name: "Learn", path: "/learn" },
            { name: chapter.title, path: `/learn/${chapter.id}` },
          ],
          main: {
            "@type": ["WebPage", "LearningResource"],
            learningResourceType: "Lesson",
            educationalLevel: "Beginner",
            inLanguage: "en",
            teaches: chapter.lessons.map((l) => l.title),
          },
        })}
      />
      <PageHero crumb={chapter.title} eyebrow={`Chapter ${index + 1} of ${ACADEMY.length}`} title={chapter.title} lede={chapter.summary}>
        <p className="mb-5 flex items-center gap-2 text-sm text-white/70">
          <Clock className="h-4 w-4 text-emerald" aria-hidden="true" /> About {minutes} min read, {chapter.lessons.length} lessons and a quiz
        </p>
        <ChapterProgress chapterId={chapter.id} total={chapter.lessons.length} className="max-w-md" />
      </PageHero>

      <div className="bg-white py-16">
        <div className="mx-auto grid max-w-[1170px] gap-12 px-5 lg:grid-cols-[260px_1fr]">
          <nav aria-label="In this chapter" className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">In this chapter</p>
            <ol className="mt-4 space-y-1 border-l border-line">
              {chapter.lessons.map((l, i) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} className="-ml-px block border-l-2 border-transparent py-2 pl-4 text-sm text-muted transition-colors hover:border-emerald hover:text-ink">
                    {i + 1}. {l.title}
                  </a>
                </li>
              ))}
              <li>
                <a href="#quiz" className="-ml-px block border-l-2 border-transparent py-2 pl-4 text-sm font-semibold text-emerald-dark hover:border-emerald">
                  Check your understanding
                </a>
              </li>
            </ol>
          </nav>

          <div className="min-w-0 max-w-[760px]">
            {chapter.lessons.map((l, i) => (
              <article key={l.id} id={l.id} className="scroll-mt-24 border-b border-line pb-12 pt-2 first:pt-0 [&:not(:first-child)]:mt-12">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-dark">Lesson {i + 1}</p>
                <h2 className="mb-6 mt-2 text-3xl font-extrabold leading-tight">{l.title}</h2>
                <LessonBlocks blocks={l.blocks} />
                <div className="mt-8">
                  <MarkReadButton chapterId={chapter.id} lessonId={l.id} />
                </div>
              </article>
            ))}

            <section id="quiz" className="mt-14 scroll-mt-24">
              <h2 className="text-3xl font-extrabold">Check your understanding</h2>
              <p className="mb-6 mt-2 text-muted">Five questions. Nothing is stored on our servers, only on your own device.</p>
              <Quiz chapterId={chapter.id} questions={chapter.quiz} />
            </section>

            <p className="mt-12 rounded-2xl bg-sage p-5 text-xs leading-relaxed text-muted">
              <strong className="text-ink">Education, not advice.</strong> {RISK_WARNING} Examples use illustrative numbers and are not live prices or recommendations.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
              {prev ? (
                <Link href={`/learn/${prev.id}`} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm font-bold hover:border-emerald">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {prev.title}
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link href={`/learn/${next.id}`} className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3.5 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white">
                  Next: {next.title} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link href="/brokers" className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3.5 text-sm font-bold text-forest hover:bg-emerald-dark hover:text-white">
                  Compare brokers <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
