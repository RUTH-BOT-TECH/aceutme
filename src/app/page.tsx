'use client';

import Link from 'next/link';
import {
  MonitorPlay,
  BookOpen,
  Trophy,
  Newspaper,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { scrapedCoverage, SCRAPED_COUNT } from '@/lib/scraped';
import { NEWS_POSTS } from '@/data/mockData';
import { fetchLeaderboard, type LeaderboardRow } from '@/lib/queries';
import { subjectLabel } from '@/lib/questions';

export default function HomePage() {
  // Real results only — the RPC returns opt-in rows and public columns.
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard(5).then((rows) => {
      if (!cancelled) setLeaderboard(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="pb-16">
      {/* Top Announcement Bar */}
      <div className="bg-amber-400 px-4 py-2 text-center text-xs font-bold text-emerald-950 sm:text-sm">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-4 w-4" />
          Free CBT practice, no sign-up. Real JAMB past questions, timed like the exam hall.
        </span>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-800/80 px-3.5 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
                <GraduationCap className="h-4 w-4" />
                2026/2027 UTME & Post-UTME Prep
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Score <span className="text-amber-400">300+</span> in JAMB with Confidence.
              </h1>
              <p className="mt-4 max-w-xl text-base text-emerald-100/90 sm:text-lg">
                Practice with our realistic JAMB CBT Simulator, master past questions with
                step-by-step explanations, and stay ahead with live CAPS & university admission news.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/cbt"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-emerald-950 shadow-lg transition hover:bg-amber-300"
                >
                  <MonitorPlay className="h-5 w-5" />
                  Launch JAMB CBT Simulator
                </Link>
                <Link
                  href="/classroom"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3.5 text-sm font-bold text-white ring-1 ring-white/25 transition hover:bg-white/20"
                >
                  <BookOpen className="h-5 w-5" />
                  Study Past Questions
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-emerald-200 sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" /> Real UTME Interface
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" /> Instant Explanations
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" /> Built-in Calculator
                </span>
              </div>
            </div>

            {/* Quick Stats / Preview Card */}
            <div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/20 backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Live CBT Mode
                  </p>
                  <h2 className="text-xl font-bold text-white">UTME 4-Subject Mock</h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-200">
                  <Clock className="h-3.5 w-3.5 text-amber-400" /> Timed
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                {['english-language', 'mathematics', 'biology', 'chemistry'].map((subj) => (
                  <div
                    key={subj}
                    className="rounded-xl bg-emerald-950/50 px-3.5 py-2.5 font-medium text-emerald-100 ring-1 ring-white/10"
                  >
                    {subjectLabel(subj)}
                  </div>
                ))}
              </div>
              <Link
                href="/cbt"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50"
              >
                Start Mock Exam Now <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Real past questions — the archive people actually search for */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Real JAMB past questions, {SCRAPED_COUNT.toLocaleString()} of them
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Harvested paper by paper from {scrapedCoverage().length} subjects, 2017&ndash;2025.
              Every question shows the option JAMB marked correct &mdash; no question here is a
              guess you cannot check.
            </p>
          </div>
          <Link
            href="/practice/mathematics/past-questions"
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Browse by year
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {scrapedCoverage()
            .slice(0, 12)
            .map((c) => (
              <Link
                key={c.subject}
                href={`/practice/${c.subject}/past-questions`}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <p className="truncate text-xs font-extrabold text-slate-900">
                  {subjectLabel(c.subject)}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                  {c.count} questions
                </p>
              </Link>
            ))}
        </div>
      </section>

      {/* CBT Simulators Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            Choose Your Exam Simulator
          </h2>
          <Link
            href="/cbt"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Open Simulator →
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'JAMB CBT Simulator',
              desc: 'Practice 4-subject UTME past questions with timer & calculator.',
              badge: 'Most Popular',
              color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
            },
            {
              title: 'Single Subject Practice',
              desc: 'Focus on one subject at a time with instant answer feedback.',
              badge: 'Custom',
              color: 'bg-amber-50 text-amber-800 border-amber-200',
            },
            {
              title: 'WAEC & NECO Prep',
              desc: 'Master objective & theory past questions for SSCE success.',
              badge: 'SSCE',
              color: 'bg-sky-50 text-sky-800 border-sky-200',
            },
            {
              title: 'Post-UTME Screening',
              desc: 'Tailored practice for UNILAG, OAU, UI, UNN & ABU.',
              badge: '2026/2027',
              color: 'bg-purple-50 text-purple-800 border-purple-200',
            },
          ].map((item) => (
            <Link
              key={item.title}
              href="/cbt"
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${item.color}`}
              >
                {item.badge}
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-emerald-700">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* News + Leaderboard */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Latest News */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                <Newspaper className="h-5 w-5 text-emerald-700" />
                Latest School & CAPS News
              </h2>
              <Link
                href="/news"
                className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                See all news →
              </Link>
            </div>

            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
              {NEWS_POSTS.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-base font-extrabold text-slate-900">No verified news yet</p>
                  <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-600">
                    This feed only carries announcements we can trace to an official source. We do not
                    invent admission news — a wrong cut-off mark can cost someone a year.
                  </p>
                  <a
                    href="https://www.jamb.gov.ng"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
                  >
                    Check JAMB directly →
                  </a>
                </div>
              ) : (
                NEWS_POSTS.map((post) => (
                  <Link key={post.id} href="/news" className="block p-5 transition hover:bg-slate-50">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                        {post.category}
                      </span>
                      <span className="font-semibold text-slate-500">{post.schoolName}</span>
                      <span className="text-slate-500">• {post.date}</span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900 hover:text-emerald-700">{post.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 line-clamp-2">{post.summary}</p>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Leaderboard */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                <Trophy className="h-5 w-5 text-amber-500" />
                CBT Leaderboard
              </h2>
              <Link
                href="/cbt"
                className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Compete →
              </Link>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="space-y-3">
                {leaderboard.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
                    <p className="text-sm font-extrabold text-slate-900">No scores recorded yet</p>
                    <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-slate-600">
                      This table fills with real results as students finish mock exams. Nothing here is
                      pre-filled — a leaderboard nobody earned is just decoration.
                    </p>
                  </div>
                ) : (
                  leaderboard.map((entry) => (
                    <div
                      key={entry.rank}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${
                            entry.rank === 1
                              ? 'bg-amber-400 text-emerald-950'
                              : entry.rank === 2
                              ? 'bg-slate-300 text-slate-800'
                              : entry.rank === 3
                              ? 'bg-amber-700 text-white'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          #{entry.rank}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{entry.displayName}</p>
                          <p className="text-xs text-slate-500">{entry.subjects.join(', ')}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-emerald-700">
                          {entry.totalScore}/{entry.maxScore}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {Math.floor(entry.timeTakenSeconds / 60)}m {entry.timeTakenSeconds % 60}s
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
