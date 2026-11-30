'use client';

import { useEffect, useRef, useState } from 'react';
import { Clock, CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';
import type { NovelQuestion } from '@/data/novel';

type Opt = 'A' | 'B' | 'C' | 'D';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Timed novel test. Questions are picked and shuffled on the client so two
 * students never get the same paper in the same order.
 */
export default function NovelQuiz({
  questions,
  questionCount = 10,
  minutes = 5,
}: {
  questions: NovelQuestion[];
  questionCount?: number;
  minutes?: number;
}) {
  const [seed, setSeed] = useState(0);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, Opt>>({});
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const [submitted, setSubmitted] = useState(false);

  // Shuffling must not run during prerender — Math.random() is an unstable value
  // under cacheComponents, so the paper is built in an effect after mount.
  const [paper, setPaper] = useState<NovelQuestion[]>([]);

  useEffect(() => {
    setPaper(shuffle(questions).slice(0, Math.min(questionCount, questions.length)));
  }, [questions, questionCount, seed]);

  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    if (!started || submitted) return;

    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setSubmitted(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [started, submitted]);

  const score = paper.reduce(
    (n, q) => (answersRef.current[q.id] === q.answer ? n + 1 : n),
    0,
  );
  const answeredCount = Object.keys(answers).length;

  const restart = () => {
    setSeed((s) => s + 1);
    setAnswers({});
    setSecondsLeft(minutes * 60);
    setSubmitted(false);
    setStarted(true);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  if (paper.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600 shadow-sm">
        Preparing your questions…
      </div>
    );
  }

  if (!started) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <Trophy className="mx-auto h-10 w-10 text-amber-500" />
        <p className="mt-3 text-sm font-extrabold text-slate-900">
          {Math.min(questionCount, questions.length)} questions · {minutes} minutes
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Answers are marked instantly with an explanation for each one.
        </p>
        <button
          onClick={() => setStarted(true)}
          className="mt-4 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          Start the test
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <Clock className="h-4 w-4 text-emerald-700" />
          <span className={secondsLeft <= 60 ? 'text-red-600' : ''}>{mm}:{ss}</span>
        </span>
        <span className="text-xs font-semibold text-slate-600">
          Answered {answeredCount}/{paper.length}
        </span>
        {submitted ? (
          <span className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            Score {score}/{paper.length}
          </span>
        ) : null}
      </div>

      {/* Questions */}
      <ol className="mt-4 space-y-5">
        {paper.map((q, idx) => {
          const picked = answers[q.id];
          return (
            <li key={q.id}>
              <p className="text-sm font-semibold text-slate-900">
                <span className="mr-1.5 text-slate-500">{idx + 1}.</span>
                {q.question}
                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                  Ch. {q.chapter}
                </span>
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {(Object.keys(q.options) as Opt[]).map((k) => {
                  const isPicked = picked === k;
                  const isCorrect = k === q.answer;
                  let cls = 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300';
                  if (submitted && isCorrect) cls = 'border-emerald-400 bg-emerald-50 font-bold text-emerald-900';
                  else if (submitted && isPicked && !isCorrect) cls = 'border-red-300 bg-red-50 text-red-900';
                  else if (!submitted && isPicked) cls = 'border-emerald-500 bg-emerald-50 font-bold text-emerald-900';

                  return (
                    <button
                      key={k}
                      disabled={submitted}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: k }))}
                      className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${cls}`}
                    >
                      <span className="font-bold">{k}</span>
                      <span>{q.options[k]}</span>
                      {submitted && isCorrect ? <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-600" /> : null}
                      {submitted && isPicked && !isCorrect ? <XCircle className="ml-auto h-4 w-4 shrink-0 text-red-500" /> : null}
                    </button>
                  );
                })}
              </div>
              {submitted ? (
                <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
                  <strong className="font-bold">Why:</strong> {q.explanation}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        {!submitted ? (
          <button
            onClick={() => setSubmitted(true)}
            className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Submit and see answers
          </button>
        ) : null}
        <button
          onClick={restart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" /> New set
        </button>
      </div>
    </div>
  );
}
