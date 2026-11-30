'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, Sparkles, RotateCcw, ArrowRight } from 'lucide-react';
import { generateQuestions, type GenQuestion } from '@/lib/mathgen';

type Opt = 'A' | 'B' | 'C' | 'D';

/**
 * Free point-and-question wrapper for a topic drill.
 *
 * Answers are generated from the syllabus topic, so this never runs dry and never
 * ships a wrong answer: the correct option is computed, not remembered.
 */
export default function TopicDrill({
  topicName,
  topicId,
  questionCount = 10,
}: {
  topicName: string;
  topicId: string;
  questionCount?: number;
}) {
  const [seed, setSeed] = useState(1);
  const [questions, setQuestions] = useState<GenQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Opt | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);

  // Generated in an effect: Math.random-free, but keeping it out of render means
  // cacheComponents never sees a value that changes between prerender and visit.
  useEffect(() => {
    // Generated on the client from a plain topic id — a Server Component cannot
    // hand a function to a Client Component, and the generator is pure anyway.
    setQuestions(generateQuestions(topicId, questionCount, seed));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setAnswered(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed, questionCount, topicId]);

  const q = questions[index];

  if (!q) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600 shadow-sm">
        Preparing {topicName} questions…
      </div>
    );
  }

  const isLast = index === questions.length - 1;
  const correct = picked === q.answer;

  const next = () => {
    setPicked(null);
    if (isLast) {
      setSeed((s) => s + 1);
    } else {
      setIndex((i) => i + 1);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" /> {topicName}
        </span>
        <span className="text-xs font-semibold text-slate-600">
          {index + 1} / {questions.length} · Score {score}/{answered}
        </span>
      </div>

      <p className="mt-4 text-sm font-semibold leading-relaxed text-slate-900">{q.question}</p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {(Object.keys(q.options) as Opt[]).map((k) => {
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
                setAnswered((a) => a + 1);
                if (k === q.answer) setScore((s) => s + 1);
              }}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition ${cls}`}
            >
              <span className="font-bold">{k}</span>
              <span className="flex-1">{q.options[k]}</span>
              {picked && isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : null}
              {picked && isPicked && !isCorrect ? <XCircle className="h-4 w-4 shrink-0 text-red-500" /> : null}
            </button>
          );
        })}
      </div>

      {picked ? (
        <>
          <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
            <strong className="font-bold">{correct ? 'Correct.' : `Not quite — the answer is ${q.answer}.`}</strong>{' '}
            {q.explanation}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={next}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              {isLast ? 'New set' : 'Next question'} <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Restart
            </button>
          </div>
        </>
      ) : (
        <p className="mt-3 text-[11px] text-slate-500">
          Choose an option. Generated on the fly from the JAMB syllabus — no question is reused.
        </p>
      )}
    </div>
  );
}
