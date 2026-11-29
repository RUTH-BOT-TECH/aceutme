import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-100 bg-emerald-950 text-emerald-100">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="AceUTME" className="h-8 w-8 rounded-lg" />
              <span className="text-lg font-extrabold text-white">
                Ace<span className="text-amber-400">UTME</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm text-emerald-200/80">
              Built for Nigerian students preparing for JAMB UTME, WAEC, NECO, and Post-UTME.
              Practice with real past questions, track your CAPS updates, and aim for 300+.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/cbt" className="hover:text-white">
                  JAMB CBT Simulator
                </Link>
              </li>
              <li>
                <Link href="/classroom" className="hover:text-white">
                  Past Questions Classroom
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-white">
                  Admission & CAPS News
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white">
                  Student Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
              Subjects
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-emerald-200/80">
              <li>Use of English</li>
              <li>Mathematics & Physics</li>
              <li>Biology & Chemistry</li>
              <li>Economics & Government</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-emerald-900 pt-6 text-center text-xs text-emerald-300/70">
          © {new Date().getFullYear()} AceUTME. Empowering Nigerian Scholars.
        </div>
      </div>
    </footer>
  );
}
