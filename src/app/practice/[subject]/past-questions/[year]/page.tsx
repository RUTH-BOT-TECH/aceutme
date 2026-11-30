import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, ExternalLink, ShieldCheck } from 'lucide-react';
import { subjectName } from '@/data/subjects';
import { scrapedFor, scrapedIndex } from '@/lib/scraped';
import PastQuestionDrill, { type PastQuestion } from '@/components/PastQuestionDrill';
import PastQuestionList from '@/components/PastQuestionList';

/**
 * /practice/[subject]/past-questions/[year]
 *
 * One paper, fully answerable. The server hands the client plain data only —
 * a Client Component cannot receive a function prop (that broke the build once).
 */

export function generateStaticParams() {
  return scrapedIndex();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; year: string }>;
}): Promise<Metadata> {
  const { subject: slug, year } = await params;
  const name = subjectName(slug);
  const rows = scrapedFor(slug, Number(year));
  if (!rows.length) return { title: 'Past questions not found — AceUTME' };

  const title = `${name} JAMB ${year} Past Questions and Answers | AceUTME`;
  const description = `All ${rows.length} ${name} questions from JAMB ${year}, each with the correct answer marked and explained. Free CBT practice, no sign-up.`;

  return {
    title,
    description,
    alternates: { canonical: `/practice/${slug}/past-questions/${year}` },
    openGraph: { title, description, type: 'website' },
  };
}

export default async function YearPage({
  params,
}: {
  params: Promise<{ subject: string; year: string }>;
}) {
  const { subject: slug, year } = await params;
  const y = Number(year);
  const rows = scrapedFor(slug, y);
  if (!rows.length) notFound();

  const name = subjectName(slug);
  const sourceUrl = rows[0].source_url;

  const questions: PastQuestion[] = rows.map((r) => ({
    text: r.question,
    options: r.options,
    answer: r.answer,
    year: r.year,
    sourceUrl: r.source_url,
    attribution: r.attribution,
    explanation: r.explanation,
  }));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <nav className="text-xs font-semibold text-slate-500">
        <Link href="/practice" className="hover:text-emerald-700">
          Practice
        </Link>{' '}
        /{' '}
        <Link href={`/practice/${slug}`} className="hover:text-emerald-700">
          {name}
        </Link>{' '}
        /{' '}
        <Link href={`/practice/${slug}/past-questions`} className="hover:text-emerald-700">
          Past questions
        </Link>{' '}
        / <span className="text-slate-700">{y}</span>
      </nav>

      <h1 className="mt-4 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <CalendarDays className="h-7 w-7 text-emerald-700" />
        {name} JAMB {y}
      </h1>

      <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">
        <ShieldCheck className="h-3.5 w-3.5" /> {rows.length} questions · answer marked on every one
      </p>

      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        Work through the paper and you are marked as you go — the correct option and the year it was
        marked appear the moment you choose. Order is shuffled so a second run is not memory.
      </p>

      <div className="mt-5">
        <PastQuestionDrill questions={questions} subjectName={name} year={y} />
      </div>

      {/* Server-rendered: the drill above is client-only, and the question text is
          what these pages get found for. */}
      <PastQuestionList questions={questions} subjectName={name} year={y} />

      <section className="mt-6 flex flex-wrap gap-2">
        <Link
          href={`/practice/${slug}/topics`}
          className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          Drill {name} by topic
        </Link>
        <Link
          href={`/practice/${slug}/past-questions`}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Other years
        </Link>
      </section>

      <p className="mt-6 text-[11px] leading-relaxed text-slate-500">
        Source:{' '}
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1 font-semibold underline hover:text-emerald-700"
        >
          {rows[0].attribution} <ExternalLink className="h-3 w-3" />
        </a>
        . Questions are reproduced from that public archive with the source linked on each item;
        AceUTME does not claim authorship of them.
      </p>
    </div>
  );
}
