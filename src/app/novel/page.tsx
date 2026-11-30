import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, AlertTriangle, ExternalLink, Users, Layers, Compass } from 'lucide-react';
import DisclaimerStrip from '@/components/DisclaimerStrip';
import { NOVEL_NOTE } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'JAMB Novel 2026 — The Lekki Headmaster | AceUTME',
  description:
    'The prescribed JAMB 2026 UTME Use of English novel, The Lekki Headmaster by Kabir Alabi Garba: chapters, characters and themes to study, and where to get the official copy.',
  alternates: { canonical: '/novel' },
};

/**
 * Facts here are deliberately limited to what is verifiable: the title, the
 * author and the chapter count. Plot summaries and "likely questions" floating
 * around online are unverified recollections, and publishing them as though they
 * were the set text could cost a student marks. We link to the novel itself.
 */
const CHAPTERS = [
  'Dusk', 'The Assembly', 'Stardom Schools', 'The MD', 'Staff Room', 'Pressure',
  'Money', 'Parents', 'The Crack', 'Relocation', 'Resolution', 'Dawn',
];

const THEMES = [
  {
    title: 'Leadership under pressure',
    body: 'The headmaster carries the weight of the whole school. Ask yourself at each point: what is he responsible for, and what is he actually able to control?',
  },
  {
    title: 'The business of education',
    body: 'Stardom Schools is a school and also a business. Follow the tension between fees, salaries and standards — JAMB likes questions about motive here.',
  },
  {
    title: 'Family against duty',
    body: 'The pressure to relocate comes from home as much as from work. Trace whose interests conflict with whose, and why he hesitates.',
  },
  {
    title: 'Integrity and compromise',
    body: 'Several characters are asked to bend. Note who refuses, who bends, and what it costs each of them.',
  },
];

const HOW_TO_STUDY = [
  'Read the actual novel, not just summaries. Questions are set on detail — who said what, and in which chapter.',
  'Keep a character map. Every name, their role at the school, and one thing they want.',
  'Track chapter by chapter: what changes between the start and end of each one.',
  'Note vocabulary in context — prose passages in Use of English often test words taken from the set text.',
  'Practise comprehension passages under time pressure; the novel feeds the comprehension section, not a separate paper.',
];

export default function NovelPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-start gap-3">
        <BookOpen className="mt-1 h-8 w-8 shrink-0 text-emerald-700" />
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            JAMB 2026 Novel — <em>The Lekki Headmaster</em>
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            The prescribed text for UTME Use of English, by Kabir Alabi Garba. It replaces
            the previous set novel, <em>The Life Changer</em>.
          </p>
        </div>
      </div>

      {/* Honest notice up front, not buried */}
      <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong className="font-bold">Why there are no practice questions on this page.</strong>{' '}
          {NOVEL_NOTE}
        </span>
      </div>

      {/* Key facts */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Author</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Kabir Alabi Garba</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Chapters</p>
          <p className="mt-1 text-sm font-bold text-slate-900">12 — from “Dusk” to “Dawn”</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Set for</p>
          <p className="mt-1 text-sm font-bold text-slate-900">2026 UTME, Use of English</p>
        </div>
      </div>

      {/* How to get it */}
      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <ExternalLink className="h-5 w-5 text-emerald-700" />
          Get the official copy first
        </h2>
        <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
          <p>
            Candidates who register at an accredited JAMB CBT centre are entitled to a copy of the
            set novel as part of registration. <strong>If it is not handed to you, ask for it
            explicitly</strong> — it is part of what you paid for, and reading the real text is
            worth more than any summary.
          </p>
          <p className="mt-3 text-xs text-emerald-800">
            Chapters, names and quotations are best learned from the book itself. Third-party
            “likely question” lists circulating online are recollections, not the set text.
          </p>
        </div>
      </section>

      {/* Structure */}
      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Layers className="h-5 w-5 text-emerald-700" />
          Structure — 12 chapters
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Use this as a checklist while reading. Tick each chapter off as you finish it and write
          one line on what changed.
        </p>
        <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CHAPTERS.map((c, i) => (
            <li
              key={c}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            >
              <span className="text-slate-500">{i + 1}.</span> {c}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[11px] text-slate-500">
          Chapter titles vary between summaries online. Match them to your own copy.
        </p>
      </section>

      {/* Themes */}
      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Users className="h-5 w-5 text-emerald-700" />
          What questions usually come from
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {THEMES.map((t) => (
            <div key={t.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-bold text-slate-900">{t.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Study method */}
      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Compass className="h-5 w-5 text-emerald-700" />
          How to actually study it
        </h2>
        <ul className="mt-3 space-y-2">
          {HOW_TO_STUDY.map((h) => (
            <li
              key={h}
              className="flex gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Where the novel feeds the exam */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-extrabold text-slate-900">Then practise the paper it feeds</h2>
        <p className="mt-1 text-sm text-slate-600">
          The set text shows up inside Use of English — comprehension, inference and vocabulary.
          Practise the real subject so the skill transfers, not just the plot.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/practice/english-language"
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            English Language practice
          </Link>
          <Link
            href="/cbt"
            className="rounded-xl border border-emerald-700 px-4 py-2.5 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
          >
            Take a full CBT mock
          </Link>
        </div>
      </section>

      <DisclaimerStrip />
    </div>
  );
}
