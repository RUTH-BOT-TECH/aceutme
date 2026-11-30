'use client';

import { useState, useMemo, useEffect } from 'react';
import { BookOpen, Search, Eye, EyeOff, MessageSquare, Send } from 'lucide-react';
import { QUESTIONS, Question } from '@/data/mockData';
import { groupedCatalogue, subjectDisplay } from '@/lib/questions';
import { fetchQuestionsWithStatus } from '@/lib/queries';
import RichText from '@/components/RichText';

export default function ClassroomPage() {
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  // Comments start empty — seeded "student" comments are fake engagement.
  const [comments, setComments] = useState<Record<string, { author: string; text: string }[]>>({});
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});
  const [questionsBank, setQuestionsBank] = useState<Question[]>(QUESTIONS);
  const [loading, setLoading] = useState(false);
  const [degraded, setDegraded] = useState<{ reason: string; message: string } | null>(null);

  // Re-query the server whenever the subject changes — the bank is far too
  // large to load once and filter in the browser.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchQuestionsWithStatus({
      subject: selectedSubject === 'All' ? undefined : selectedSubject,
      year: selectedYear === 'All' ? undefined : selectedYear,
    })
      .then((res) => {
        if (cancelled) return;
        if (res.questions.length > 0) setQuestionsBank(res.questions);
        setDegraded(res.degraded ?? null);
      })
      .catch((err: unknown) => {
        if (!cancelled) setDegraded({ reason: 'network', message: err instanceof Error ? err.message : 'Load failed.' });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedSubject, selectedYear]);

  const filteredQuestions = useMemo(() => {
    return questionsBank.filter((q) => {
      const matchSubj = selectedSubject === 'All' || q.subject === selectedSubject;
      const matchYear = selectedYear === 'All' || String(q.year) === selectedYear;
      const matchSearch =
        !search.trim() ||
        q.questionText.toLowerCase().includes(search.toLowerCase()) ||
        subjectDisplay(q.subject).toLowerCase().includes(search.toLowerCase());
      return matchSubj && matchYear && matchSearch;
    });
  }, [selectedSubject, selectedYear, search, questionsBank]);

  const addComment = (qId: string) => {
    const text = (commentInput[qId] || '').trim();
    if (!text) return;
    setComments((prev) => ({
      ...prev,
      [qId]: [...(prev[qId] || []), { author: 'You (Scholar)', text }],
    }));
    setCommentInput((prev) => ({ ...prev, [qId]: '' }));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <BookOpen className="h-7 w-7 text-emerald-700" />
            AceUTME Classroom
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Study real JAMB past questions by subject & year with step-by-step explanations.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium focus:border-emerald-600 focus:outline-none"
        >
          <option value="All">All Subjects</option>
          {groupedCatalogue().map((group) => (
            <optgroup key={group.key} label={group.label}>
              {group.subjects.map((subj) => (
                <option key={subj.slug} value={subj.slug}>
                  {subj.name} ({subj.questionCount.toLocaleString()})
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium focus:border-emerald-600 focus:outline-none"
        >
          <option value="All">All Years</option>
          <option value="2025">2025</option>
          <option value="2024">2024</option>
        </select>
      </div>

      {/* Questions List */}
      <div className="mt-6 space-y-5">
        {filteredQuestions.map((q, idx) => {
          const isRevealed = Boolean(revealed[q.id]);
          const qComments = comments[q.id] || [];
          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">
                  {q.examType} {q.year} • {subjectDisplay(q.subject)}
                </span>
                <span className="font-semibold text-slate-500">Question #{idx + 1}</span>
              </div>

              <p className="mt-3 text-base font-semibold text-slate-900">
                <RichText text={q.questionText} />
              </p>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                  const isCorrect = isRevealed && q.correctOption === opt;
                  return (
                    <div
                      key={opt}
                      className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                        isCorrect
                          ? 'border-emerald-600 bg-emerald-50 font-bold text-emerald-900'
                          : 'border-slate-200 bg-slate-50/50 text-slate-700'
                      }`}
                    >
                      <span className="mr-2 font-bold">{opt}.</span>
                      <RichText text={q.options[opt]} />
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <button
                  onClick={() =>
                    setRevealed((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  {isRevealed ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide Explanation
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Show Answer & Explanation
                    </>
                  )}
                </button>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <MessageSquare className="h-3.5 w-3.5" /> {qComments.length} Discussions
                </span>
              </div>

              {isRevealed && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950">
                  <p className="font-bold">Correct Answer: Option {q.correctOption}</p>
                  <p className="mt-1 text-emerald-900">
                    <RichText text={q.explanation} />
                  </p>
                </div>
              )}

              {/* Discussion Box */}
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                {qComments.map((c, i) => (
                  <div key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span className="font-bold text-slate-800">{c.author}: </span>
                    <span className="text-slate-600">{c.text}</span>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={commentInput[q.id] || ''}
                    onChange={(e) =>
                      setCommentInput((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Ask a question or share a tip..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                  />
                  <button
                    onClick={() => addComment(q.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Send className="h-3 w-3" /> Post
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
