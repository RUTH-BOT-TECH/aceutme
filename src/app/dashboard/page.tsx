'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Trophy, Clock, MonitorPlay, Database } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';

interface Attempt {
  id: string;
  studentName: string;
  subjects: string[];
  totalScore: number;
  subjectScores: Record<string, number>;
  timeTakenSeconds: number;
  createdAt: string;
}

export default function DashboardPage() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('aceutme_attempts') || '[]');
      setAttempts(saved);
    } catch {
      setAttempts([]);
    }
  }, []);

  const avgScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((acc, a) => acc + a.totalScore, 0) / attempts.length)
      : 0;
  const bestScore =
    attempts.length > 0 ? Math.max(...attempts.map((a) => a.totalScore)) : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <LayoutDashboard className="h-7 w-7 text-emerald-700" />
            Student Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your JAMB CBT mock scores, speed, and subject performance.
          </p>
        </div>

        <Link
          href="/cbt"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <MonitorPlay className="h-4 w-4" /> New CBT Mock
        </Link>
      </div>

      {/* Supabase Status Banner */}
      <div className="mt-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
        <span className="flex items-center gap-2 font-semibold">
          <Database className="h-4 w-4 text-emerald-700" />
          {isSupabaseConfigured
            ? 'Connected to Supabase Cloud Database'
            : 'Running in Instant Preview Mode (local storage). Add NEXT_PUBLIC_SUPABASE_URL & ANON_KEY to sync to Supabase.'}
        </span>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Mocks Taken</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{attempts.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Average Score</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">
            {avgScore}
            <span className="text-sm font-normal text-slate-400">/400</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Best Score</p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-extrabold text-amber-500">
            <Trophy className="h-6 w-6" />
            {bestScore}
            <span className="text-sm font-normal text-slate-400">/400</span>
          </p>
        </div>
      </div>

      {/* Attempt History */}
      <h2 className="mt-8 text-lg font-extrabold text-slate-900">Recent CBT Attempts</h2>
      {attempts.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-600">
            You haven’t completed any CBT mock exams yet.
          </p>
          <Link
            href="/cbt"
            className="mt-4 inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Take Your First Mock Exam
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {attempts.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  {a.studentName} — {a.subjects.join(', ')}
                </p>
                <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {Math.floor(a.timeTakenSeconds / 60)}m {a.timeTakenSeconds % 60}s •{' '}
                  {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-extrabold text-emerald-700">
                  {a.totalScore}
                  <span className="text-xs font-normal text-slate-400">/400</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
