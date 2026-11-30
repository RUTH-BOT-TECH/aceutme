import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BookOpen, AlertTriangle, Users, Layers, Compass, ListChecks, BookA,
  ChevronRight, ExternalLink,
} from 'lucide-react';
import DisclaimerStrip from '@/components/DisclaimerStrip';
import NovelQuiz from '@/components/NovelQuiz';
import {
  NOVEL, NOVEL_CHAPTERS, NOVEL_QUESTIONS, NOVEL_GLOSSARY,
} from '@/data/novel';

export const metadata: Metadata = {
  title: 'JAMB 2026 Novel — The Lekki Headmaster: Summary, Questions & Practice | AceUTME',
  description:
    'Free study guide for The Lekki Headmaster, the JAMB 2026 UTME Use of English set novel: chapter-by-chapter summary, key facts, vocabulary, 40 practice questions with answers, and a timed novel test.',
  alternates: { canonical: '/novel' },
  openGraph: {
    title: 'The Lekki Headmaster — JAMB 2026 novel summary, questions and practice',
    description:
      'Chapter summaries, key facts, vocabulary and a timed test for the 2026 JAMB set novel.',
    type: 'article',
  },
};

const KEY_CHARACTERS = [
  { name: 'Mr. Adewale Adebepo', role: 'The principal — “The Lekki Headmaster”. 24 years at Stardom.' },
  { name: 'Mrs. Ibidun Gloss', role: 'Managing Director. Pragmatic, business-minded, quick to judge.' },
  { name: 'Mrs. Grace Apeh', role: 'Vice-principal. Steps in when Bepo breaks down.' },
  { name: 'Seri Adebepo', role: 'Bepo’s wife, living in London. Presses hardest for the move.' },
  { name: 'Chief David Aje', role: 'The MD’s late father — hired Bepo after a single meeting.' },
  { name: 'Chief Mrs. Solape Bayo', role: 'The MD’s mother, on the board. Fears the cooperative.' },
  { name: 'Pastor Ope Wande', role: 'Physics teacher and pastor, asked to counsel Bepo.' },
  { name: 'Mr. Fafore', role: 'English teacher sacked unfairly at Open Day.' },
  { name: 'Mr. Guta', role: 'Influential parent who instigates the sacking.' },
  { name: 'Chief Didi Ogba', role: 'Tosh’s father — detained, then cleared. Wrongly called an ex-convict.' },
  { name: 'Banky & Tosh', role: 'Students whose feud turns into a family legal battle.' },
  { name: 'Ikenna Egbu', role: 'Student who recounts the Jos excursion.' },
  { name: 'Tai', role: 'Ibadan passport agent who assists Bepo.' },
];

const THEMES = [
  { title: 'Japa and its cost', body: 'Migration is shown as mixed: money for some, loneliness and struggle for others. Learn the examples — the novel rarely asks for a general verdict.' },
  { title: 'Leadership under pressure', body: 'Bepo carries a school, a family and other people’s private crises. Track what he controls and what he cannot.' },
  { title: 'Impulsive authority', body: 'The MD sacks a teacher on a parent’s word and is later embarrassed. A favoured source of questions on judgement.' },
  { title: 'Money and trust', body: 'The cooperative holds ₦95 million and the board panics. Watch the move from suspicion to oversight.' },
  { title: 'Family rivalry', body: 'Two boys inherit a feud from their mothers’ and fathers’ competitions. Note how adults escalate what children start.' },
  { title: 'Integrity versus survival', body: 'Fafore’s near-dismissal and Bepo’s passport bribe show what people do to keep a job or leave a country.' },
];

export default function NovelPage() {
  const byChapter = Array.from({ length: NOVEL.chapters }, (_, i) => i + 1).map((n) => ({
    n,
    items: NOVEL_QUESTIONS.filter((q) => q.chapter === n),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Hero */}
      <div className="flex items-start gap-3">
        <BookOpen className="mt-1 h-9 w-9 shrink-0 text-emerald-700" />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            JAMB 2026 · {NOVEL.subject}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {NOVEL.title}
          </h1>
          <p className="mt-1 text-sm text-slate-700">
            by <strong className="font-bold text-slate-900">{NOVEL.author}</strong> · {NOVEL.chapters} chapters · replaces{' '}
            <em>{NOVEL.replaces}</em>
          </p>
        </div>
      </div>

      {/* At-a-glance counts */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Chapters summarised', value: String(NOVEL_CHAPTERS.length) },
          { label: 'Practice questions', value: String(NOVEL_QUESTIONS.length) },
          { label: 'Vocabulary words', value: String(NOVEL_GLOSSARY.length) },
          { label: 'Timed test', value: 'Yes' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
            <p className="mt-1 text-xl font-extrabold text-emerald-700">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Honest provenance note — small, not a wall */}
      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          These are <strong className="font-bold">practice questions we write ourselves</strong> against
          the published story — not official JAMB items and not leaked questions. JAMB sets on detail,
          so always check a fact against your own copy of the novel.
        </span>
      </div>

      {/* Quick nav */}
      <nav className="mt-6 flex flex-wrap gap-2 text-xs">
        {[
          ['#summary', 'Chapter summary'],
          ['#characters', 'Characters'],
          ['#themes', 'Themes'],
          ['#questions', 'Questions'],
          ['#vocabulary', 'Vocabulary'],
          ['#test', 'Timed test'],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
          >
            {label}
          </a>
        ))}
      </nav>

      {/* Where to get the book */}
      <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <ExternalLink className="h-5 w-5 text-emerald-700" />
          Get the official copy
        </h2>
        <p className="mt-2">
          Candidates who register at an accredited JAMB CBT centre are entitled to a copy of the set
          novel as part of registration. <strong>If you are not handed one, ask for it</strong> — it is
          part of what you paid for. Summaries help you revise; the book is what the questions are set on.
        </p>
      </section>

      {/* Chapter summary */}
      <section id="summary" className="mt-10 scroll-mt-20">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Layers className="h-5 w-5 text-emerald-700" />
          Chapter-by-chapter summary
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Read one chapter, then its key facts. The bullets are the details examiners actually ask for.
        </p>
        <div className="mt-4 space-y-3">
          {NOVEL_CHAPTERS.map((c) => (
            <details
              key={c.number}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              open={c.number === 1}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-800">
                    {c.number}
                  </span>
                  {c.title}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-90" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{c.summary}</p>
              <div className="mt-3 rounded-xl bg-slate-50 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Key facts to remember
                </p>
                <ul className="mt-2 space-y-1.5">
                  {c.keyFacts.map((f) => (
                    <li key={f} className="flex gap-2 text-xs leading-relaxed text-slate-700">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Characters */}
      <section id="characters" className="mt-10 scroll-mt-20">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Users className="h-5 w-5 text-emerald-700" />
          Characters and who they are
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Most lost marks in set-text questions come from mixing up two names. Learn these cold.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {KEY_CHARACTERS.map((p) => (
            <div key={p.name} className="rounded-xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-sm font-bold text-slate-900">{p.name}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-700">{p.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Themes */}
      <section id="themes" className="mt-10 scroll-mt-20">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Compass className="h-5 w-5 text-emerald-700" />
          Themes
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {THEMES.map((t) => (
            <div key={t.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm font-bold text-slate-900">{t.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Questions grouped by chapter */}
      <section id="questions" className="mt-10 scroll-mt-20">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <ListChecks className="h-5 w-5 text-emerald-700" />
          Practice questions with answers
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          {NOVEL_QUESTIONS.length} questions in JAMB format, grouped by chapter. Tap a question to reveal
          the answer and why it is right.
        </p>

        {byChapter.filter((g) => g.items.length > 0).map((g) => (
          <div key={g.n} className="mt-5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-700">
              Chapter {g.n}
            </h3>
            <div className="mt-2 space-y-2">
              {g.items.map((q, idx) => (
                <details key={q.id} className="group rounded-xl border border-slate-200 bg-white p-4">
                  <summary className="cursor-pointer list-none">
                    <span className="text-sm font-semibold text-slate-900">
                      <span className="mr-1.5 text-slate-500">{idx + 1}.</span>
                      {q.question}
                    </span>
                  </summary>
                  <ul className="mt-3 space-y-1.5">
                    {(Object.keys(q.options) as Array<'A' | 'B' | 'C' | 'D'>).map((k) => {
                      const correct = k === q.answer;
                      return (
                        <li
                          key={k}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            correct
                              ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-900'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="mr-2 font-bold">{k}</span>
                          {q.options[k]}
                          {correct ? <span className="ml-2 text-[10px] font-bold uppercase">✓ correct</span> : null}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
                    <strong className="font-bold">Why:</strong> {q.explanation}
                  </p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Vocabulary */}
      <section id="vocabulary" className="mt-10 scroll-mt-20">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <BookA className="h-5 w-5 text-emerald-700" />
          Vocabulary from the novel
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Use of English tests these words in context. {NOVEL_GLOSSARY.length} words, with the chapter
          each comes from.
        </p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2 font-bold">Word</th>
                <th className="px-4 py-2 font-bold">Meaning</th>
                <th className="px-4 py-2 font-bold">Ch.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {NOVEL_GLOSSARY.map((g) => (
                <tr key={g.word}>
                  <td className="px-4 py-2 font-bold text-slate-900">{g.word}</td>
                  <td className="px-4 py-2 text-slate-700">{g.meaning}</td>
                  <td className="px-4 py-2 text-slate-500">{g.chapter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Timed test */}
      <section id="test" className="mt-10 scroll-mt-20">
        <h2 className="text-lg font-extrabold text-slate-900">Timed novel test</h2>
        <p className="mt-1 text-xs text-slate-600">
          10 random questions, 5 minutes. Same feel as the CBT — answers lock in when time runs out.
        </p>
        <div className="mt-4">
          <NovelQuiz questions={NOVEL_QUESTIONS} questionCount={10} minutes={5} />
        </div>
      </section>

      {/* Cross-sell to the paper it feeds */}
      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-extrabold text-slate-900">Then practise the paper it feeds</h2>
        <p className="mt-1 text-sm text-slate-700">
          The set text appears inside Use of English — comprehension, inference and vocabulary. Train the
          subject, not just the plot.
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
            Full CBT mock
          </Link>
        </div>
      </section>

      <DisclaimerStrip />
    </div>
  );
}
