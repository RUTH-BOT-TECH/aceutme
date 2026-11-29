import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import { SUBJECTS, subjectToSlug } from '@/lib/questions';

export const metadata: Metadata = {
  title: 'JAMB Past Questions by Subject — Free CBT Practice | AceUTME',
  description:
    'Practise free timed JAMB CBT past questions in English, Mathematics, Biology, Chemistry, Physics, Economics and Government.',
};

export default function PracticeIndexPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <BookOpen className="h-7 w-7 text-emerald-700" />
        Practice by subject
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">
        Every subject has a timed CBT set and a browsable list with answers. No sign-up, no install.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {SUBJECTS.map((subject) => (
          <Link
            key={subject}
            href={`/practice/${subjectToSlug(subject)}`}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-slate-900 group-hover:text-emerald-700">
                  {subject}
                </p>
                <p className="mt-1 text-xs text-slate-500">JAMB UTME past questions</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-emerald-600" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
