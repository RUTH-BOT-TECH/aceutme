import Link from 'next/link';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <Compass className="h-12 w-12 text-slate-300" />
      <h1 className="mt-4 text-2xl font-extrabold text-slate-900">That page does not exist</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        The link may be out of date, or the school or subject is not one we cover yet.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/schools"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          Browse schools
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </div>
    </div>
  );
}
