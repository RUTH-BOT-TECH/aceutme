'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Trophy, Clock, MonitorPlay, Database, AlertTriangle } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { subjectDisplay } from '@/lib/questions';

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
  const [source, setSource] = useState<'cloud' | 'device' | 'signed-out'>('device');
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fromDevice = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('aceutme_attempts') || '[]');
        if (!cancelled) setAttempts(Array.isArray(saved) ? saved : []);
      } catch {
        if (!cancelled) setAttempts([]);
      }
    };

    (async () => {
      // No Supabase, or not configured: local storage is the honest answer.
      if (!isSupabaseConfigured || !supabase) {
        fromDevice();
        return;
      }

      const { data: auth } = await supabase.auth.getUser();
      if (cancelled) return;

      if (!auth?.user) {
        // RLS only exposes this user's own rows, so there is nothing to read
        // without a session. Say so rather than showing an empty table.
        setSource('signed-out');
        fromDevice();
        return;
      }

      const { data, error } = await supabase
        .from('cbt_attempts')
        .select('id, display_name, subjects, total_score, subject_scores, time_taken_seconds, created_at')
        .eq('user_id', auth.user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (cancelled) return;

      if (error) {
        // Never swallow this — a silent failure here looks like "no attempts".
        setLoadError(error.message);
        fromDevice();
        return;
      }

      const rows: Attempt[] = (data ?? []).map((r) => ({
        id: String(r.id),
        studentName: r.display_name ?? 'Scholar',
        subjects: Array.isArray(r.subjects) ? r.subjects : [],
        totalScore: Number(r.total_score) || 0,
        subjectScores: (r.subject_scores ?? {}) as Record<string, number>,
        timeTakenSeconds: Number(r.time_taken_seconds) || 0,
        createdAt: String(r.created_at ?? ''),
      }));

      setSource('cloud');
      if (rows.length > 0) {
        setAttempts(rows);
      } else {
        // Signed in but nothing saved yet; still show any device history.
        fromDevice();
      }
    })();

    return () => {
      cancelled = true;
    };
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
          {source === 'cloud'
            ? 'Results synced to your account — available on any device'
            : source === 'signed-out'
              ? 'Showing results saved on this device. Sign in to keep your scores across devices.'
              : isSupabaseConfigured
                ? 'Showing results saved on this device'
                : 'Local preview mode — add NEXT_PUBLIC_SUPABASE_URL & ANON_KEY to sync.'}
        </span>
      </div>

      {loadError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong className="font-bold">Could not load your saved results:</strong> {loadError}
          </span>
        </div>
      )}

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
                  {a.studentName} — {a.subjects.map(subjectDisplay).join(', ')}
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
