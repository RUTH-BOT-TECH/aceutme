import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { NON_AFFILIATION, TRADEMARK_NOTE } from '@/lib/legal';

/** Compact non-affiliation strip for the footer of every page. */
export default function DisclaimerStrip() {
  return (
    <div className="border-t border-slate-200 bg-slate-100/80">
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <p className="text-xs leading-relaxed text-slate-600">
            {NON_AFFILIATION} {TRADEMARK_NOTE}{' '}
            <Link href="/legal" className="font-semibold text-emerald-700 underline hover:text-emerald-800">
              Read the full disclaimer
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
