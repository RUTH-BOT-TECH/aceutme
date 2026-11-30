import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, Clock, ExternalLink, Layers } from 'lucide-react';
import { SUBJECT_CATALOGUE, getSubject, subjectLabel } from '@/lib/questions';
import { scrapedFor } from '@/lib/scraped';

/**
 * SEO landing page: /practice/[slug]
 * One page per subject in the real ALOC catalogue — these are the pages that
 * get found for "JAMB mathematics past questions" style searches.
 */

const SUBJECT_BLURB: Record<string, string> = {
  'english-language':
    'Comprehension passages, synonyms and antonyms, sentence interpretation, oral forms and lexis. Every UTME candidate writes it, and it is the subject students under-practise most.',
  mathematics:
    'Number bases, indices and logarithms, polynomials, plane geometry, trigonometry, statistics and probability. Speed matters here, so practise against the clock.',
  biology:
    'Cell biology, genetics, ecology, nutrition, transport systems and evolution. Heavy on recall — repetition is the whole strategy.',
  chemistry:
    'Atomic structure, chemical bonding, stoichiometry, acids and bases, organic chemistry and electrochemistry. Diagram and calculation questions are common.',
  physics:
    'Mechanics, waves, electricity, magnetism, optics and modern physics. Most questions need a formula applied, not memorised.',
  economics:
    'Demand and supply, elasticity, market structures, national income, money and banking. Definitions carry a lot of marks.',
  government:
    'Constitutional concepts, federalism, separation of powers, political parties and Nigerian political history. Dates and documents matter.',
  accounting:
    'Double entry, trial balance, final accounts, depreciation, partnership and company accounts. Work the numbers, do not just read them.',
  commerce:
    'Trade, business units, finance, insurance, warehousing and marketing. Heavy on definition and structure.',
  crk: 'Old and New Testament narrative, the Gospels, Acts and the Epistles. Named-answer questions reward precise recall.',
  'literature-in-english':
    'Drama, prose and poetry — including set texts. Read the passage before the question; the answer is usually in the extract.',
  geography: 'Map reading, physical geography, climate, population and regional studies. Map work is where marks are won and lost.',
  'civic-education':
    'Citizenship, rights and duties, democracy, the rule of law and national values. Increasingly required alongside Government.',
  insurance:
    'Risk, indemnity, premiums, policy types and claims. Definition-heavy and easy to score on if you know the terms.',
  history: 'Nigerian and West African history, colonial rule and independence movements. Dates and sequences carry the marks.',
};

export function generateStaticParams() {
  return SUBJECT_CATALOGUE.map((s) => ({ subject: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject: slug } = await params;
  const s = getSubject(slug);
  if (!s) return { title: 'Subject not found — AceUTME' };

  const title = `${s.name} Past Questions — Free CBT Practice | AceUTME`;
  const description = `Practise ${s.questionCount.toLocaleString()} verified ${s.name} past questions (${s.minYear}–${s.maxYear}) with a timed CBT simulator and instant scoring. No sign-up, no install.`;

  return {
    title,
    description,
    alternates: { canonical: `/practice/${s.slug}` },
    openGraph: { title, description, type: 'website' },
  };
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: slug } = await params;
  const s = getSubject(slug);
  if (!s) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: `${s.name} past questions`,
    learningResourceType: 'Practice problems',
    educationalLevel: 'Senior secondary / tertiary entry',
    about: s.name,
    isAccessibleForFree: true,
    numberOfItems: s.questionCount,
  };

  const related = SUBJECT_CATALOGUE.filter((x) => x.category === s.category && x.slug !== s.slug).slice(0, 6);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="text-xs font-semibold text-slate-500">
        <Link href="/" className="hover:text-emerald-700">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/practice" className="hover:text-emerald-700">
          Practice
        </Link>{' '}
        / <span className="text-slate-700">{s.name}</span>
      </nav>

      <h1 className="mt-4 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <BookOpen className="h-7 w-7 text-emerald-700" />
        {s.name} Past Questions
      </h1>

      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-md bg-emerald-100 px-2 py-1 text-emerald-800">
          {s.questionCount.toLocaleString()} questions
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
          {s.minYear}–{s.maxYear}
        </span>
        {s.exams.map((e) => (
          <span key={e} className="rounded-md bg-slate-100 px-2 py-1 text-slate-700">
            {e === 'post_utme' ? 'Post-UTME' : e.toUpperCase()}
          </span>
        ))}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        {SUBJECT_BLURB[s.slug] ??
          `Practise ${s.name} past questions from real examination papers, with a timer and instant scoring.`}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/cbt"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <Clock className="h-4 w-4" /> Start {s.name} practice
        </Link>
        <Link
          href="/classroom"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <Layers className="h-4 w-4" /> Browse with answers
        </Link>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-extrabold text-slate-900">How to use this</h2>
        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
          <li>
            <span className="font-bold text-slate-900">1.</span> Take one timed set of 20 questions. Use
            the clock — speed is half of what a CBT screening tests.
          </li>
          <li>
            <span className="font-bold text-slate-900">2.</span> Review every wrong answer before starting
            the next set. Practising wrong answers you never revisit teaches nothing.
          </li>
          <li>
            <span className="font-bold text-slate-900">3.</span> Come back the next day. Twenty questions a
            night for a month beats one long weekend.
          </li>
        </ol>
      </section>

      {related.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-base font-extrabold text-slate-900">Related subjects</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {related.map((x) => (
              <Link
                key={x.slug}
                href={`/practice/${x.slug}`}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
              >
                {x.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Practice By Topic — the syllabus-driven drill */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-extrabold text-slate-900">Practice By Topic</p>
          <p className="mt-1 text-xs text-slate-600">
            Drill one JAMB syllabus topic at a time, with fresh questions and worked answers.
          </p>
        </div>
        <Link
          href={`/practice/${s.slug}/topics`}
          className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          Choose a topic
        </Link>
      </div>

      {/* Real past questions — only rendered when we actually hold some */}
      {scrapedFor(s.slug).length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-extrabold text-slate-900">Real JAMB past questions</p>
            <p className="mt-1 text-xs text-slate-600">
              {scrapedFor(s.slug).length.toLocaleString()} questions from actual JAMB papers, every
              one with its marked answer.
            </p>
          </div>
          <Link
            href={`/practice/${s.slug}/past-questions`}
            className="rounded-xl border border-emerald-700 px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            Open past questions
          </Link>
        </div>
      ) : null}

      {s.slug === 'english-language' ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-5">
          <div>
            <p className="text-sm font-extrabold text-amber-950">
              Set novel for 2026: <em>The Lekki Headmaster</em>
            </p>
            <p className="mt-1 text-xs text-amber-900">
              Comprehension and vocabulary come from the prescribed text. See what is covered and
              how to study it.
            </p>
          </div>
          <Link
            href="/novel"
            className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-700"
          >
            Novel guide
          </Link>
        </div>
      ) : null}

      <p className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        These are past-question style practice sets, not advance notice of any examination. Read the{' '}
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
