import RichText from '@/components/RichText';
import { ExternalLink } from 'lucide-react';
import type { PastQuestion } from '@/components/PastQuestionDrill';

/**
 * Static, server-rendered list of every question in a paper, with its answer.
 *
 * WHY THIS EXISTS: the drill above is a Client Component and only draws its first
 * question after mount, so none of the question text ever reached the HTML. These
 * are the pages people find by searching "JAMB 2023 mathematics past questions and
 * answers" — if the text is not in the HTML, the page cannot rank for them.
 *
 * It is also the honest fallback: a student who just wants to read the answers and
 * the solutions without clicking through gets them all, in order.
 */
export default function PastQuestionList({
  questions,
  subjectName,
  year,
}: {
  questions: PastQuestion[];
  subjectName: string;
  year: number;
}) {
  return (
    <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <summary className="cursor-pointer text-sm font-extrabold text-slate-900">
        Read all {questions.length} {subjectName} {year} questions with answers
      </summary>

      <ol className="mt-4 space-y-4">
        {questions.map((q, i) => (
          <li key={`${q.sourceUrl}-${i}`} className="border-t border-slate-100 pt-4 first:border-t-0 first:pt-0">
            <div className="flex gap-2">
              <span className="shrink-0 text-xs font-bold text-slate-400">{i + 1}.</span>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold leading-relaxed text-slate-900">
                  <RichText text={q.text} />
                </div>

                <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                  {Object.entries(q.options).map(([k, v]) => (
                    <li
                      key={k}
                      className={
                        k === q.answer
                          ? 'rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900'
                          : 'rounded-lg px-2.5 py-1.5 text-xs text-slate-700'
                      }
                    >
                      <span className="font-bold">{k}.</span> <RichText text={v} />
                      {k === q.answer ? <span className="ml-1 font-bold text-emerald-700">✓</span> : null}
                    </li>
                  ))}
                </ul>

                <p className="mt-2 text-xs font-bold text-emerald-800">
                  Answer: {q.answer}
                </p>

                {q.explanation ? (
                  <div className="mt-1 whitespace-pre-line rounded-lg bg-slate-50 px-2.5 py-2 text-xs leading-relaxed text-slate-700">
                    <span className="font-bold text-slate-900">Solution: </span>
                    <RichText text={q.explanation} />
                  </div>
                ) : null}

                <a
                  href={q.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-700"
                >
                  Source: {q.attribution} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </details>
  );
}
