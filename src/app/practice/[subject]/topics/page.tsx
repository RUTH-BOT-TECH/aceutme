import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Layers, ArrowLeft, Zap, Info } from 'lucide-react';
import DisclaimerStrip from '@/components/DisclaimerStrip';
import TopicDrill from '@/components/TopicDrill';
import { getSyllabus, allTopics, generatableTopics, SUBJECTS_WITH_SYLLABUS } from '@/data/syllabus';
import { canGenerate } from '@/lib/mathgen';
import { getSubject, subjectName } from '@/data/subjects';

export function generateStaticParams() {
  return SUBJECTS_WITH_SYLLABUS.map((subject) => ({ subject }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject } = await params;
  const syl = getSyllabus(subject);
  if (!syl) return {};
  const name = subjectName(subject);
  const title = `${name} — Practice By Topic | AceUTME`;
  const description = `Drill ${name} one JAMB syllabus topic at a time. ${generatableTopics(subject).length} topics generate fresh practice questions on demand, each with a worked explanation.`;
  return { title, description, alternates: { canonical: `/practice/${subject}/topics` } };
}

export default async function TopicsPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const syl = getSyllabus(subject);
  if (!syl) notFound();

  const name = getSubject(subject)?.name ?? subjectName(subject);
  const topics = allTopics(subject);
  const gen = generatableTopics(subject);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href={`/practice/${subject}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {name}
      </Link>

      <h1 className="mt-3 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <Layers className="h-7 w-7 text-emerald-700" />
        {name} — Practice By Topic
      </h1>
      <p className="mt-2 text-sm text-slate-700">
        The fastest way to fix a weak area. Pick one syllabus topic and drill it until it stops
        being a problem — the same idea serious CBT apps are built around.
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-lg bg-emerald-50 px-3 py-1.5 font-bold text-emerald-800">
          {topics.length} syllabus topics
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5 font-bold text-amber-900">
          <Zap className="h-3.5 w-3.5" /> {gen.length} with unlimited generated questions
        </span>
      </div>

      {syl.sections.map((section) => (
        <section key={section.id} className="mt-8">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-600">
            {section.title}
          </h2>
          <div className="mt-3 space-y-3">
            {section.topics.map((t) => {
              const canGen = canGenerate(t.id);
              return (
                <div
                  key={t.id}
                  id={t.id}
                  className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{t.name}</p>
                      {t.note ? <p className="mt-0.5 text-xs text-slate-600">{t.note}</p> : null}
                    </div>
                    {canGen ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-[10px] font-bold uppercase text-emerald-800">
                        <Zap className="h-3 w-3" /> Unlimited
                      </span>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">
                        Syllabus topic
                      </span>
                    )}
                  </div>

                  {canGen ? (
                    <div className="mt-3">
                      <TopicDrill topicName={t.name} topicId={t.id} questionCount={10} />
                    </div>
                  ) : (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                      This topic is in the JAMB syllabus but does not have auto-generated drill
                      questions yet. Practice it through the full-subject CBT so the questions are
                      real rather than invented.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-extrabold text-slate-900">Why generated, not copied</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-700">
          Every “unlimited” question here is built from the published JAMB syllabus and its answer is
          computed, then checked — so it cannot be wrong, cannot run out, and is not lifted from
          anyone else’s app. Topics without a generator are labelled honestly instead of being padded
          with invented questions.
        </p>
      </section>

      <DisclaimerStrip />
    </div>
  );
}
