import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FileQuestion, CalendarDays, ArrowRight, ShieldCheck } from 'lucide-react';
import { subjectName, getSubject } from '@/data/subjects';
import { scrapedCoverage, scrapedYears, scrapedFor, scrapedSolved, SCRAPED_COUNT } from '@/lib/scraped';

/**
 * /practice/[subject]/past-questions
 *
 * Real JAMB past questions, harvested with attribution, every one with its marked
 * answer. This is the page people actually search for ("JAMB 2023 mathematics
 * past questions and answers"), so it is built to be found and to be honest about
 * where the questions came from.
 */

export function generateStaticParams() {
  return scrapedCoverage().map((c) => ({ subject: c.subject }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject: slug } = await params;
  const name = subjectName(slug);
  const years = scrapedYears(slug);
  const count = scrapedFor(slug).length;
  if (!count) return { title: 'Past questions not found — AceUTME' };

  const title = `${name} JAMB Past Questions & Answers (${years[0]}–${years[years.length - 1]}) | AceUTME`;
  const description = `${count} real JAMB ${name} past questions with the correct answer marked on every one. Year by year, free, no sign-up.`;

  return {
    title,
    description,
    alternates: { canonical: `/practice/${slug}/past-questions` },
    openGraph: { title, description, type: 'website' },
  };
}

export default async function PastQuestionsPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: slug } = await params;
  const years = scrapedYears(slug);
  if (!years.length) notFound();

  const name = subjectName(slug);
  const total = scrapedFor(slug).length;
  const solved = scrapedSolved(slug);
  const meta = getSubject(slug);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <nav className="text-xs font-semibold text-slate-500">
        <Link href="/" className="hover:text-emerald-700">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/practice" className="hover:text-emerald-700">
          Practice
        </Link>{' '}
        /{' '}
        <Link href={`/practice/${slug}`} className="hover:text-emerald-700">
          {name}
        </Link>{' '}
        / <span className="text-slate-700">Past questions</span>
      </nav>

      <h1 className="mt-4 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <FileQuestion className="h-7 w-7 text-emerald-700" />
        {name} JAMB Past Questions
      </h1>

      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-md bg-emerald-100 px-2 py-1 text-emerald-800">
          {total.toLocaleString()} questions
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
          {years[years.length - 1]}–{years[0]}
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-slate-700">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> Answer on every question
        </span>
        {solved > 0 ? (
          <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
            {solved.toLocaleString()} with worked solution
          </span>
        ) : null}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        Every question here is a real JAMB question that has appeared in a past paper, and every one
        shows the option JAMB marked correct. Pick a year and start — you are marked immediately and
        the worked solution is shown before you move on.
      </p>

      <section className="mt-6">
        <h2 className="text-base font-extrabold text-slate-900">Choose a year</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {years.map((y) => {
            const n = scrapedFor(slug, y).length;
            return (
              <Link
                key={y}
                href={`/practice/${slug}/past-questions/${y}`}
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <span className="flex items-center gap-2.5">
                  <CalendarDays className="h-4 w-4 text-emerald-700" />
                  <span className="text-sm font-extrabold text-slate-900">{y} JAMB</span>
                </span>
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  {n} questions
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-700" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-extrabold text-slate-900">Or drill by syllabus topic</h2>
        <p className="mt-1 text-sm text-slate-600">
          Past questions tell you what JAMB asked. Topic drills attack the weak area underneath.
        </p>
        <Link
          href={`/practice/${slug}/topics`}
          className="mt-3 inline-flex rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          Practice {name} by topic
        </Link>
      </section>

      <p className="mt-6 text-[11px] leading-relaxed text-slate-500">
        Questions in this section are reproduced from the publicly available{' '}
        <a
          href="https://www.schoolngr.com/classroom"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="font-semibold underline hover:text-emerald-700"
        >
          SchoolNGR Classroom
        </a>{' '}
        past-question archive, with the source page linked on each question. AceUTME does not claim
        authorship of these questions. {meta ? `${meta.name} ` : ''}
        {SCRAPED_COUNT.toLocaleString()} questions across all subjects are available on this site.
      </p>
    </div>
  );
}
