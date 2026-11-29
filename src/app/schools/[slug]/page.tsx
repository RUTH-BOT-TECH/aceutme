import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GraduationCap, ExternalLink, Clock, BookOpen, TrendingUp, AlertTriangle } from 'lucide-react';
import { INSTITUTIONS, getInstitution } from '@/data/institutions';

/**
 * SEO landing page: /schools/[slug]
 *
 * These pages exist because a candidate Googles "UNILAG cut off mark" or
 * "OAU post utme past questions" — not the homepage. One page per institution
 * is how the established platforms get their traffic.
 *
 * Deliberately no invented figures: no fake cut-off numbers, no fake dates.
 * A wrong cut-off mark can cost somebody a whole academic year.
 */

export function generateStaticParams() {
  return INSTITUTIONS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const school = getInstitution(slug);
  if (!school) return { title: 'School not found — AceUTME' };

  const title = `${school.shortName} Post-UTME & JAMB CBT Practice — ${school.name}`;
  const description = `Practise timed JAMB CBT past questions for ${school.name} (${school.shortName}) in ${school.state} State. Free, no sign-up, works on any phone.`;

  return {
    title,
    description,
    alternates: { canonical: `/schools/${school.slug}` },
    openGraph: { title, description, type: 'website' },
  };
}

export default async function SchoolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const school = getInstitution(slug);
  if (!school) notFound();

  const faqs = [
    {
      q: `Does ${school.shortName} set its own Post-UTME?`,
      a: `${school.shortName} (${school.name}) runs its own screening each session and announces the format, dates and fee on its official portal. Always confirm the current format there before you pay for anything.`,
    },
    {
      q: `What is ${school.shortName}'s cut-off mark?`,
      a: `${school.shortName} publishes departmental cut-off marks every session, and they change. We do not publish a figure here because a stale number is worse than no number — check the official portal and JAMB CAPS for the current marks.`,
    },
    {
      q: `Are the questions here ${school.shortName} past questions?`,
      a: `No — and nobody legitimately sells ${school.shortName}'s official screening paper, because institutions do not release their question banks after the exam. What you practise here is JAMB UTME past-question content, which is the closest legitimate preparation for a screening CBT that tests the same subjects.`,
    },
    {
      q: `Do I need to pay or sign up?`,
      a: `No. Open the CBT simulator, pick your four subjects, and start. No account, no card, no install.`,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="text-xs font-semibold text-slate-500">
        <Link href="/" className="hover:text-emerald-700">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/schools" className="hover:text-emerald-700">
          Schools
        </Link>{' '}
        / <span className="text-slate-700">{school.shortName}</span>
      </nav>

      <h1 className="mt-4 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <GraduationCap className="h-7 w-7 text-emerald-700" />
        {school.name} Post-UTME &amp; JAMB CBT Practice
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {school.type === 'university' ? 'University' : 'Polytechnic'} · {school.state} State ·{' '}
        {school.shortName} aspirants
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/cbt"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <Clock className="h-4 w-4" /> Start timed CBT — free
        </Link>
        <a
          href={school.portal}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          Official portal <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Honest warning — this is the differentiator */}
      <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-extrabold text-amber-950">
              Nobody sells {school.shortName}&rsquo;s official screening paper
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
              Institutions do not release their screening question banks after the exam. Packages
              advertised as &ldquo;{school.shortName} Post-UTME past questions&rdquo; are recollections
              written by candidates from memory — answers included, accuracy not guaranteed. Practise
              JAMB past questions instead, and read the official screening notice for the format.
            </p>
          </div>
        </div>
      </div>

      {school.cutOffNote ? (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <TrendingUp className="h-4 w-4 text-emerald-700" /> About {school.shortName} cut-off marks
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{school.cutOffNote}</p>
          <p className="mt-2 text-xs text-slate-500">
            We do not publish a number here on purpose — cut-off marks change every session and a
            stale figure causes real harm. Confirm on the{' '}
            <a href={school.portal} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline">
              official portal
            </a>{' '}
            and on JAMB CAPS.
          </p>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <BookOpen className="h-4 w-4 text-emerald-700" /> Subjects to practise
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {school.popularSubjects.map((s) => (
            <Link
              key={s}
              href={`/practice/${s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
            >
              {s}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-base font-extrabold text-slate-900">Questions students ask</h2>
        <div className="mt-3 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="rounded-xl border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer text-sm font-bold text-slate-900">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
