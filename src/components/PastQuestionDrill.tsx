'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react';
import RichText from '@/components/RichText';

type Opt = 'A' | 'B' | 'C' | 'D' | 'E';

export interface PastQuestion {
  text: string;
  options: Record<string, string>;
  answer: string;
  year: number;
  sourceUrl: string;
  attribution: string;
  explanation?: string;
}

/**
 * Real past-question drill.
 *
 * Every item carries the marked answer and the page it came from, because the
 * answer is the whole point of a past question — a question you cannot check is
 * not practice, it is a guess. The attribution line is shown, not buried.
 */
export default function PastQuestionDrill({
  questions,
  subjectName,
  year,
}: {
  questions: PastQuestion[];
  subjectName: string;
  year?: number;
}) {
  const [order, setOrder] = useState<number[] | null>(null);
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<Opt | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  // Shuffled in an effect, not in render: cacheComponents rejects values that
  // differ between the prerender pass and the browser.
  useEffect(() => {
    const idx = questions.map((_, i) => i);
    let a = (questions.length * 2654435761) >>> 0;
    const rand = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    setOrder(idx);
    setPos(0);
    setPicked(null);
    setScore(0);
    setAnswered(0);
  }, [questions]);

  if (!questions.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600 shadow-sm">
        No past questions loaded for this selection yet.
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600 shadow-sm">
        Preparing {subjectName} past questions…
      </div>
    );
  }

  const q = questions[order[pos]];
  const keys = Object.keys(q.options) as Opt[];
  const correct = picked === q.answer;
  const isLast = pos === order.length - 1;

  const next = () => {
    setPicked(null);
    setPos((p) => (p + 1) % order.length);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          {subjectName} · JAMB {q.year}
        </span>
        <span className="text-xs font-semibold text-slate-600">
          {pos + 1} / {order.length}
          {answered > 0 ? ` · Score ${score}/${answered}` : ''}
        </span>
      </div>

      <div className="mt-4 text-sm font-semibold leading-relaxed text-slate-900">
        <RichText text={q.text} />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {keys.map((k) => {
          const isCorrect = k === q.answer;
          const isPicked = picked === k;
          let cls = 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300';
          if (picked) {
            if (isCorrect) cls = 'border-emerald-400 bg-emerald-50 font-bold text-emerald-900';
            else if (isPicked) cls = 'border-red-300 bg-red-50 text-red-900';
          }
          return (
            <button
              key={k}
              disabled={!!picked}
              onClick={() => {
                setPicked(k);
                setAnswered((n) => n + 1);
                if (k === q.answer) setScore((n) => n + 1);
              }}
              className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition ${cls}`}
            >
              <span className="font-bold">{k}</span>
              <span className="flex-1">
                <RichText text={q.options[k]} />
              </span>
              {picked && isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : null}
              {picked && isPicked && !isCorrect ? (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              ) : null}
            </button>
          );
        })}
      </div>

      {picked ? (
        <>
          <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-950">
            <p className="font-bold">
              {correct ? 'Correct.' : `Not quite — the answer is ${q.answer}: ${q.options[q.answer]}`}
            </p>
            <p className="mt-1 text-emerald-900">
              JAMB marked option {q.answer} for this question in {q.year}.
            </p>
            {q.explanation ? (
              <div className="mt-2 border-t border-emerald-200 pt-2 text-emerald-950">
                <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                  Solution
                </p>
                <div className="space-y-1 whitespace-pre-line">
                  <RichText text={q.explanation} />
                </div>
              </div>
            ) : (
              <p className="mt-2 border-t border-emerald-200 pt-2 text-[11px] text-emerald-900">
                The published solution for this question is still being added. The correct option
                above is JAMB&rsquo;s own mark — use it to check yourself either way.
              </p>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={next}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              {isLast ? 'Back to first' : 'Next question'} <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                setPos(0);
                setPicked(null);
                setScore(0);
                setAnswered(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Restart
            </button>
            <a
              href={q.sourceUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-emerald-700"
            >
              Source: {q.attribution} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </>
      ) : (
        <p className="mt-3 text-[11px] text-slate-500">
          {year ? `${year} paper` : 'Past questions'} · every question below carries its marked answer.
        </p>
      )}
    </div>
  );
}
