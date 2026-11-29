import type { Metadata } from 'next';
import Link from 'next/link';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { INSTITUTIONS } from '@/data/institutions';

export const metadata: Metadata = {
  title: 'Nigerian Universities & Polytechnics — Post-UTME CBT Practice | AceUTME',
  description:
    'Practise free timed JAMB CBT past questions for UNILAG, OAU, UI, UNN, ABU, UNIBEN, UNILORIN, FUTA, LASU and YABATECH.',
};

export default function SchoolsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <GraduationCap className="h-7 w-7 text-emerald-700" />
        Schools
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">
        Pick your institution for Post-UTME context, its official portal link, and the subjects worth
        practising. Every page links straight to the official source for anything that changes yearly.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {INSTITUTIONS.map((school) => (
          <Link
            key={school.slug}
            href={`/schools/${school.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-slate-900 group-hover:text-emerald-700">
                  {school.shortName}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">{school.name}</p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {school.type} · {school.state}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-emerald-600" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
