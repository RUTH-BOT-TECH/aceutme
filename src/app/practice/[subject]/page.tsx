import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, Clock, ExternalLink } from 'lucide-react';
import { SUBJECTS, subjectToSlug } from '@/lib/questions';

/**
 * SEO landing page: /practice/[subject]
 * Targets searches like "JAMB mathematics past questions practice".
 */

const SUBJECT_BLURB: Record<string, string> = {
  'Use of English':
    'Comprehension passages, synonyms and antonyms, sentence interpretation, oral forms and lexis. The one subject every UTME candidate writes, and the one most students under-practise.',
  Mathematics:
    'Number bases, indices and logarithms, polynomials, plane geometry, trigonometry, statistics and probability. JAMB rewards speed here, so practise against the clock.',
  Biology:
    'Cell biology, genetics, ecology, nutrition, transport systems and evolution. Heavy on recall — repetition is the whole strategy.',
  Chemistry:
    'Atomic structure, chemical bonding, stoichiometry, acids and bases, organic chemistry and electrochemistry. Diagram and calculation questions are common.',
  Physics:
    'Mechanics, waves, electricity, magnetism, optics and modern physics. Most questions need a formula applied, not memorised.',
  Economics:
    'Demand and supply, elasticity, market structures, national income, money and banking. Definitions carry a lot of marks.',
  Government:
    'Constitutional concepts, federalism, separation of powers, political parties and Nigerian political history. Dates and documents matter.',
};

export function generateStaticParams() {
  return SUBJECTS.map((subject) => ({ subject: subjectToSlug(subject) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject: slug } = await params;
  const match = SUBJECTS.find((s) => subjectToSlug(s) === slug);
  if (!match) return { title: 'Subject not found — AceUTME' };

  const title = `JAMB ${match} Past Questions — Free CBT Practice | AceUTME`;
  const description = `Practise free, timed JAMB ${match} past questions with instant scoring. No sign-up, no install, works on any phone.`;

  return {
    title,
    description,
    alternates: { canonical: `/practice/${slug}` },
    openGraph: { title, description, type: 'website' },
  };
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: slug } = await params;
  const match = SUBJECTS.find((s) => subjectToSlug(s) === slug);
  if (!match) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: `JAMB ${match} Past Questions Practice`,
    learningResourceType: 'Practice problems',
    educationalLevel: 'Senior secondary / tertiary entry',
    about: match,
    isAccessibleForFree: true,
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="text-xs font-semibold text-slate-500">
        <Link href="/" className="hover:text-emerald-700">
          Home
        </Link>{' '}
        / <span className="text-slate-700">{match}</span>
      </nav>

      <h1 className="mt-4 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <BookOpen className="h-7 w-7 text-emerald-700" />
        JAMB {match} Past Questions
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{SUBJECT_BLURB[match]}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/cbt"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <Clock className="h-4 w-4" /> Start {match} practice
        </Link>
        <Link
          href="/classroom"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Browse with answers
        </Link>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-slate-900">How to use this</h2>
        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
          <li>
            <span className="font-bold text-slate-900">1.</span> Take one timed set of 20 questions.
            Use the clock — speed is half of what a CBT screening tests.
          </li>
          <li>
            <span className="font-bold text-slate-900">2.</span> Review every wrong answer before
            starting the next set. Practising wrong answers you never revisit teaches nothing.
          </li>
          <li>
            <span className="font-bold text-slate-900">3.</span> Come back the next day. Twenty
            questions a night for a month beats one long weekend.
          </li>
        </ol>
      </section>

      <section className="mt-6">
        <h2 className="text-base font-extrabold text-slate-900">Other subjects</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUBJECTS.filter((s) => s !== match).map((s) => (
            <Link
              key={s}
              href={`/practice/${subjectToSlug(s)}`}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
            >
              {s}
            </Link>
          ))}
        </div>
      </section>

      <p className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        These are JAMB UTME past-question style practice sets, not advance notice of any exam. Read the{' '}
        <Link href="/legal" className="font-semibold text-emerald-700 underline">
          full disclaimer
        </Link>{' '}
        or check{' '}
        <a
          href="https://www.jamb.gov.ng"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-emerald-700 underline"
        >
          JAMB directly <ExternalLink className="inline h-3 w-3" />
        </a>
        .
      </p>
    </div>
  );
}
