'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  Calculator,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Play,
  Award,
} from 'lucide-react';
import { QUESTIONS, Question } from '@/data/mockData';
import { groupedCatalogue, SUBJECT_PRESETS, subjectDisplay, subjectLabel, TOTAL_QUESTIONS, type SubjectMeta } from '@/lib/questions';
import { fetchExamQuestions } from '@/lib/queries';
import RichText from '@/components/RichText';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

type Phase = 'setup' | 'exam' | 'results';

export default function CbtSimulatorPage() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [studentName, setStudentName] = useState('Scholar');
  // ALOC slugs, not display names.
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'english-language',
    'mathematics',
    'biology',
    'chemistry',
  ]);
  const [durationMinutes, setDurationMinutes] = useState(20);

  // Exam state
  const [activeSubject, setActiveSubject] = useState<string>('english-language');
  const [currentIndexInSubject, setCurrentIndexInSubject] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'E'>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [showCalc, setShowCalc] = useState(false);
  const [calcInput, setCalcInput] = useState('');
  const [questionsBank, setQuestionsBank] = useState<Question[]>(QUESTIONS);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bankSource, setBankSource] = useState<string>('local');
  // Opt-in leaderboard. Off by default; the student chooses.
  const [publishScore, setPublishScore] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [perSubject, setPerSubject] = useState<{ subject: string; questions: number; source: string }[]>([]);

  // Load one subject at a time from the server — never ship the whole bank.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    fetchExamQuestions(selectedSubjects, { count: 40 })
      .then((res) => {
        if (cancelled) return;
        setBankSource(res.source ?? 'local');
        setPerSubject(res.perSubject);
        if (res.questions.length > 0) {
          setQuestionsBank(res.questions);
          // If one subject of four is empty, say which one rather than
          // letting it vanish from the exam.
          setLoadError(res.degraded ? res.degraded.message : null);
        } else if (res.degraded) {
          setLoadError(res.degraded.message);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'Could not load questions.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSubjects]);

  // Filter questions for selected subjects
  const examQuestionsBySubject = useMemo(() => {
    const map: Record<string, Question[]> = {};
    for (const subj of selectedSubjects) {
      map[subj] = questionsBank.filter((q) => q.subject === subj);
    }
    return map;
  }, [selectedSubjects, questionsBank]);

  const allExamQuestions = useMemo(
    () => selectedSubjects.flatMap((s) => examQuestionsBySubject[s] || []),
    [selectedSubjects, examQuestionsBySubject]
  );

  const currentSubjectQuestions = examQuestionsBySubject[activeSubject] || [];
  const currentQuestion = currentSubjectQuestions[currentIndexInSubject];

  // Timer
  useEffect(() => {
    if (phase !== 'exam') return;
    if (secondsLeft <= 0) {
      handleSubmitExam();
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const toggleSubject = (subj: string) => {
    if (subj === 'english-language') return; // Compulsory in JAMB
    setSelectedSubjects((prev) => {
      if (prev.includes(subj)) {
        return prev.filter((s) => s !== subj);
      }
      if (prev.length >= 4) {
        return [...prev.slice(0, 3), subj];
      }
      return [...prev, subj];
    });
  };

  const startExam = () => {
    if (selectedSubjects.length === 0) return;
    setAnswers({});
    setFlagged({});
    setActiveSubject(selectedSubjects[0]);
    setCurrentIndexInSubject(0);
    setSecondsLeft(durationMinutes * 60);
    setPhase('exam');
  };

  const handleSubmitExam = async () => {
    setPhase('results');

    // Calculate score out of 400
    const subjectScores: Record<string, number> = {};
    let totalScaled = 0;
    const perSubjectMax = 400 / selectedSubjects.length;

    for (const subj of selectedSubjects) {
      const qs = examQuestionsBySubject[subj] || [];
      const correctCount = qs.filter((q) => answers[q.id] === q.correctOption).length;
      const subjScore = qs.length > 0 ? Math.round((correctCount / qs.length) * perSubjectMax) : 0;
      subjectScores[subj] = subjScore;
      totalScaled += subjScore;
    }

    const attempt = {
      id: Date.now().toString(),
      studentName: studentName.trim() || 'Scholar',
      subjects: selectedSubjects,
      totalScore: totalScaled,
      subjectScores,
      timeTakenSeconds: durationMinutes * 60 - secondsLeft,
      createdAt: new Date().toISOString(),
      isPublic: publishScore,
    };

    // Save locally for Dashboard
    try {
      const existing = JSON.parse(localStorage.getItem('aceutme_attempts') || '[]');
      localStorage.setItem('aceutme_attempts', JSON.stringify([attempt, ...existing]));
    } catch {
      // ignore storage errors
    }

    // Save to Supabase if configured.
    // Column is `display_name` (there is no `student_name`), and `is_public`
    // defaults to false — a result only reaches the leaderboard if the student
    // opts in. Silent failures here were leaving the leaderboard permanently empty.
    if (isSupabaseConfigured && supabase) {
      // user_id defaults to auth.uid() server-side. Passing it explicitly would
      // let a signed-out client try to claim an identity it does not own.
      const { error } = await supabase.from('cbt_attempts').insert({
        display_name: attempt.studentName,
        subjects: attempt.subjects,
        total_score: attempt.totalScore,
        max_score: 400,
        subject_scores: attempt.subjectScores,
        time_taken_seconds: attempt.timeTakenSeconds,
        is_public: attempt.isPublic,
      });

      if (error) {
        setSaveError(error.message);
      }
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const evalCalc = () => {
    try {
      // Safe basic arithmetic evaluation
      const sanitized = calcInput.replace(/[^0-9+\-*/().]/g, '');
      if (!sanitized) return;
      // eslint-disable-next-line no-new-func
      const result = Function(`"use strict"; return (${sanitized})`)();
      setCalcInput(String(result));
    } catch {
      setCalcInput('Error');
    }
  };

  // ---------------- SETUP PHASE ----------------
  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-emerald-100 p-2.5 text-emerald-800">
              <Play className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                JAMB UTME CBT Simulator
              </h1>
              <p className="text-sm text-slate-600">
                Pick up to four subjects — English Language is compulsory — and sit a timed mock on real past questions.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-slate-700">
                Candidate Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Ada"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <label className="mt-2 flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={publishScore}
                  onChange={(e) => setPublishScore(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span className="text-xs leading-relaxed text-slate-600">
                  Show my score on the public leaderboard. Off by default — only your display name and
                  score are published, never your account.
                </span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700">
                Exam Duration (Minutes)
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              >
                <option value={10}>10 Minutes (Quick Sprint)</option>
                <option value={20}>20 Minutes (Standard Mock)</option>
                <option value={45}>45 Minutes (Extended)</option>
                <option value={120}>120 Minutes (Full UTME)</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label className="block text-sm font-bold text-slate-700">
                Select Subjects ({selectedSubjects.length}/4 selected)
              </label>
              <span className="text-xs text-slate-500">
                {TOTAL_QUESTIONS.toLocaleString()} questions across {groupedCatalogue().reduce((n, g) => n + g.subjects.length, 0)} subjects
              </span>
            </div>

            {loadError ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                <p className="text-xs font-bold text-amber-900">Some questions could not be loaded</p>
                <p className="mt-0.5 text-xs leading-relaxed text-amber-800">{loadError}</p>
                {perSubject.some((p) => p.questions === 0) ? (
                  <p className="mt-1.5 text-xs text-amber-800">
                    Empty: {perSubject.filter((p) => p.questions === 0).map((p) => subjectLabel(p.subject)).join(', ')}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* One-tap combinations, the way students actually register */}
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SUBJECT_PRESETS.map((preset) => {
                const active = preset.subjects.every((x) => selectedSubjects.includes(x));
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubjects([...preset.subjects]);
                      setActiveSubject(preset.subjects[0]);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-4">
              {groupedCatalogue().map((group) => (
                <div key={group.key}>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {group.label}
                    <span className="ml-1.5 font-normal normal-case tracking-normal text-slate-500">
                      — {group.blurb}
                    </span>
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {group.subjects.map((subj: SubjectMeta) => {
                      const isSelected = selectedSubjects.includes(subj.slug);
                      const isCompulsory = subj.slug === 'english-language';
                      const atLimit = selectedSubjects.length >= 4 && !isSelected;
                      return (
                        <button
                          key={subj.slug}
                          type="button"
                          disabled={atLimit}
                          onClick={() => toggleSubject(subj.slug)}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                              : atLimit
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate">{subj.name}</span>
                            <span className="block text-[11px] font-normal text-slate-500">
                              {(() => {
                                const loaded = perSubject.find((p) => p.subject === subj.slug)?.questions;
                                return loaded
                                  ? `${loaded} loaded`
                                  : `${subj.questionCount.toLocaleString()} in bank · ${subj.minYear}–${subj.maxYear}`;
                              })()}
                            </span>
                          </span>
                          {isCompulsory ? (
                            <span className="shrink-0 rounded bg-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900">
                              REQ
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            <p className="text-xs text-slate-500">
              Total Questions: <strong>{allExamQuestions.length}</strong> across{' '}
              <strong>{selectedSubjects.length}</strong> subjects
            </p>
            <button
              onClick={startExam}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <Play className="h-4 w-4" /> Start CBT Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- EXAM PHASE ----------------
  if (phase === 'exam' && currentQuestion) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <p className="text-xs font-semibold text-slate-500">Candidate: {studentName}</p>
            <h1 className="text-base font-extrabold text-emerald-950">AceUTME CBT Mode</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCalc(!showCalc)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <Calculator className="h-4 w-4 text-emerald-700" />
              Calculator
            </button>

            <div
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-extrabold ${
                secondsLeft < 120
                  ? 'bg-red-100 text-red-700'
                  : 'bg-emerald-100 text-emerald-900'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTime(secondsLeft)}
            </div>

            <button
              onClick={handleSubmitExam}
              className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold text-emerald-950 hover:bg-amber-300"
            >
              Submit Exam
            </button>
          </div>
        </div>

        {/* Subject Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {selectedSubjects.map((subj) => (
            <button
              key={subj}
              onClick={() => {
                setActiveSubject(subj);
                setCurrentIndexInSubject(0);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeSubject === subj
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          {/* Question Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                {activeSubject} • Question {currentIndexInSubject + 1} of{' '}
                {currentSubjectQuestions.length}
              </span>
              <button
                onClick={() =>
                  setFlagged((prev) => ({
                    ...prev,
                    [currentQuestion.id]: !prev[currentQuestion.id],
                  }))
                }
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  flagged[currentQuestion.id]
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {flagged[currentQuestion.id] ? 'Flagged' : 'Flag'}
              </button>
            </div>

            {currentQuestion.passage ? (
              <details open className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <summary className="cursor-pointer text-xs font-bold uppercase tracking-wide text-slate-500">
                  Reading passage
                </summary>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {currentQuestion.passage}
                </p>
              </details>
            ) : null}

            <RichText
              text={currentQuestion.questionText}
              className="mt-5 block text-base font-medium leading-relaxed text-slate-900"
            />

            {currentQuestion.imageUrl ? (
              /* Diagram questions are unanswerable without the figure. */
              <img
                src={currentQuestion.imageUrl}
                alt="Diagram for this question"
                className="mt-4 max-h-72 w-auto rounded-xl border border-slate-200 bg-white p-2"
              />
            ) : null}

            <div className="mt-6 space-y-3">
              {(['A', 'B', 'C', 'D', 'E'] as const)
                .filter((opt) => currentQuestion.options[opt])
                .map((opt) => {
                const selected = answers[currentQuestion.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt }))
                    }
                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        selected
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {opt}
                    </span>
                    <RichText text={currentQuestion.options[opt]} />
                  </button>
                );
              })}
            </div>

            {/* Prev / Next */}
            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                disabled={currentIndexInSubject === 0}
                onClick={() => setCurrentIndexInSubject((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                disabled={currentIndexInSubject >= currentSubjectQuestions.length - 1}
                onClick={() =>
                  setCurrentIndexInSubject((i) =>
                    Math.min(currentSubjectQuestions.length - 1, i + 1)
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Sidebar: Navigator + Calculator */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">
                {activeSubject} Navigator
              </h3>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {currentSubjectQuestions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isFlagged = Boolean(flagged[q.id]);
                  const isCurrent = idx === currentIndexInSubject;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndexInSubject(idx)}
                      className={`h-9 rounded-lg text-xs font-bold transition ${
                        isCurrent ? 'ring-2 ring-emerald-700 ring-offset-1' : ''
                      } ${
                        isFlagged
                          ? 'bg-amber-400 text-emerald-950'
                          : isAnswered
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded bg-emerald-600" /> Answered
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded bg-amber-400" /> Flagged
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded bg-slate-200" /> Unanswered
                </span>
              </div>
            </div>

            {showCalc && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase text-slate-600">
                    CBT Calculator
                  </h3>
                  <button
                    onClick={() => setShowCalc(false)}
                    className="text-xs text-slate-500 hover:text-slate-700"
                  >
                    Close
                  </button>
                </div>
                <input
                  type="text"
                  value={calcInput}
                  onChange={(e) => setCalcInput(e.target.value)}
                  placeholder="0"
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-right font-mono text-sm font-bold"
                />
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', 'C', '+'].map(
                    (btn) => (
                      <button
                        key={btn}
                        onClick={() =>
                          btn === 'C'
                            ? setCalcInput('')
                            : setCalcInput((prev) => prev + btn)
                        }
                        className="rounded-lg bg-slate-100 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200"
                      >
                        {btn}
                      </button>
                    )
                  )}
                  <button
                    onClick={evalCalc}
                    className="col-span-4 rounded-lg bg-emerald-700 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    = Calculate
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- RESULTS PHASE ----------------
  const perSubjectMax = Math.round(400 / selectedSubjects.length);
  const subjectBreakdown = selectedSubjects.map((subj) => {
    const qs = examQuestionsBySubject[subj] || [];
    const correct = qs.filter((q) => answers[q.id] === q.correctOption).length;
    const scaled = qs.length > 0 ? Math.round((correct / qs.length) * perSubjectMax) : 0;
    return { subj, correct, total: qs.length, scaled };
  });
  const totalScore = subjectBreakdown.reduce((acc, s) => acc + s.scaled, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-amber-100 p-3 text-amber-600">
              <Award className="h-8 w-8" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                UTME Mock Result
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {studentName} — {totalScore} / 400
              </h1>
              {saveError ? (
                <p className="mt-1 text-xs font-semibold text-amber-700">
                  Your result was saved on this device but not to the server: {saveError}
                </p>
              ) : publishScore ? (
                <p className="mt-1 text-xs font-semibold text-emerald-700">
                  Saved and published to the leaderboard.
                </p>
              ) : null}
            </div>
          </div>

          <button
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            <RotateCcw className="h-4 w-4" /> Take Another Exam
          </button>
        </div>

        {/* Subject Breakdown */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {subjectBreakdown.map((item) => (
            <div
              key={item.subj}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="text-xs font-bold text-slate-500">{item.subj}</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-800">
                {item.scaled}
                <span className="text-xs font-normal text-slate-500">/{perSubjectMax}</span>
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {item.correct} of {item.total} correct
              </p>
            </div>
          ))}
        </div>

        {/* Answer Review */}
        <h2 className="mt-8 text-lg font-extrabold text-slate-900">
          Detailed Answer & Explanation Review
        </h2>
        <div className="mt-4 space-y-4">
          {allExamQuestions.map((q, idx) => {
            const userAns = answers[q.id];
            const isCorrect = userAns === q.correctOption;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-700">
                    Q{idx + 1} • {subjectDisplay(q.subject)} ({q.year})
                  </span>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-red-600">
                      <XCircle className="h-4 w-4" />{' '}
                      {userAns ? `You picked ${userAns}` : 'Unanswered'} (Ans: {q.correctOption})
                    </span>
                  )}
                </div>
                <RichText
                  text={q.questionText}
                  className="mt-2 block text-sm font-semibold text-slate-900"
                />
                {q.explanation ? (
                  <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
                    <strong>Explanation:</strong>{' '}
                    <RichText text={q.explanation} className="text-emerald-900" />
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
