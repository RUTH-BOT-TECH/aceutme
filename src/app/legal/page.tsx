import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { DISCLAIMER_SECTIONS, BRAND } from '@/lib/legal';

export const metadata: Metadata = {
  title: `Disclaimer & Content Policy — ${BRAND}`,
  description:
    'AceUTME is an independent exam-preparation platform and is not affiliated with JAMB, WAEC, NECO or any university.',
};

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>

      <h1 className="mt-6 flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <ShieldCheck className="h-7 w-7 text-emerald-700" />
        Disclaimer &amp; Content Policy
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Plain-language terms for how {BRAND} sources, presents and corrects what it publishes.
      </p>

      <div className="mt-8 space-y-6">
        {DISCLAIMER_SECTIONS.map((s) => (
          <section key={s.heading} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900">{s.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.body}</p>
          </section>
        ))}
      </div>

      <p className="mt-8 text-xs text-slate-500">
        Questions or corrections: use the report button on any question, or contact support.
      </p>
    </div>
  );
}
