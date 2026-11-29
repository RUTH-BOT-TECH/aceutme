import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import { groupedCatalogue, TOTAL_QUESTIONS } from '@/lib/questions';

export const metadata: Metadata = {
  title: 'JAMB & WAEC Past Questions by Subject — Free CBT Practice | AceUTME',
  description:
    `Practise free timed past questions in ${groupedCatalogue()
      .flatMap((g) => g.subjects)
      .map((s) => s.name)
      .join(', ')}. ${TOTAL_QUESTIONS.toLocaleString()} verified questions.`,
};

export default function PracticeIndexPage() {
  const groups = groupedCatalogue();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <BookOpen className="h-7 w-7 text-emerald-700" />
        Practice by subject
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">
        {TOTAL_QUESTIONS.toLocaleString()} verified questions across {groups.reduce((n, g) => n + g.subjects.length, 0)}{' '}
        subjects, from JAMB, WAEC, NECO and Post-UTME papers. Timed CBT or browsable with answers.
      </p>

      <div className="mt-8 space-y-8">
        {groups.map((group) => (
          <section key={group.key}>
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">{group.label}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{group.blurb}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {group.subjects.map((subject) => (
                <Link
                  key={subject.slug}
                  href={`/practice/${subject.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-slate-900 group-hover:text-emerald-700">
                        {subject.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {subject.questionCount.toLocaleString()} questions · {subject.minYear}–{subject.maxYear}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        {subject.exams.map((e) => (e === 'post_utme' ? 'Post-UTME' : e.toUpperCase())).join(' · ')}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-emerald-600" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
