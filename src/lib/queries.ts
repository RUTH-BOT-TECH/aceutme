import { supabase, isSupabaseConfigured } from './supabase';
import { QUESTIONS } from '@/data/mockData';
import type { Question, QuestionResult } from './questions';

/**
 * Question loading.
 *
 * The old version fetched the whole bank once and filtered in the browser. That
 * works for 22 questions and collapses at 5,000 — you cannot ship the entire
 * database to every phone. Everything here asks the server for one subject at a
 * time instead, and the server decides whether Supabase or ALOC answers.
 */

interface ApiResponse {
  source: 'supabase' | 'aloc' | 'local';
  total: number;
  questions: Question[];
  degraded?: { reason: string; message: string; missingKey?: boolean };
}

export interface SubjectLoadReport {
  subject: string;
  questions: number;
  source: string;
  degraded?: { reason: string; message: string };
}

async function getQuestions(opts: {
  subject?: string;
  year?: number | string;
  count?: number;
  random?: boolean;
}): Promise<ApiResponse> {
  const params = new URLSearchParams();
  if (opts.subject) params.set('subject', opts.subject);
  if (opts.year && opts.year !== 'All') params.set('year', String(opts.year));
  if (opts.count) params.set('count', String(opts.count));
  if (opts.random === false) params.set('random', 'false');

  try {
    const res = await fetch(`/api/questions?${params.toString()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Request failed with ${res.status}`);
    const body = (await res.json()) as ApiResponse;
    if (!Array.isArray(body.questions)) throw new Error('Malformed response');
    return body;
  } catch (err) {
    return {
      source: 'local',
      total: 0,
      questions: [],
      degraded: {
        reason: 'network',
        message: err instanceof Error ? err.message : 'Could not reach the question service.',
      },
    };
  }
}

/**
 * Load a bank for one or more subjects, asking the server per subject.
 * `onProgress` fires as each subject lands so the UI can show real progress.
 */
export async function fetchExamQuestions(
  subjects: string[],
  opts: { count?: number; year?: number | string } = {},
): Promise<QuestionResult & { perSubject: SubjectLoadReport[] }> {
  const perSubject = opts.count ?? 40;

  const results = await Promise.all(
    subjects.map(async (subject) => ({
      subject,
      body: await getQuestions({ subject, year: opts.year, count: perSubject }),
    })),
  );

  const questions = results.flatMap((r) => r.body.questions);

  // Report EVERY subject that came back empty, not just the first.
  // A subject silently disappearing from the exam is the bug this prevents.
  const perSubjectReport: SubjectLoadReport[] = results.map((r) => ({
    subject: r.subject,
    questions: r.body.questions.length,
    source: r.body.source,
    degraded: r.body.degraded,
  }));

  const empties = perSubjectReport.filter((r) => r.questions === 0);
  const degraded =
    empties.length > 0
      ? {
          reason: empties[0].degraded?.reason ?? 'empty',
          message:
            `${empties.map((e) => e.subject).join(', ')} returned no questions. ` +
            (empties[0].degraded?.message ?? ''),
        }
      : undefined;

  const source = results.every((r) => r.body.source === 'local')
    ? 'local'
    : results[0]?.body.source ?? 'local';

  return {
    questions,
    source: source as Question['source'],
    degraded,
    perSubject: perSubjectReport,
  };
}

/** Single-subject browse (used by the classroom list). */
export async function fetchQuestions(opts: { subject?: string; year?: number | string; search?: string } = {}): Promise<Question[]> {
  const body = await getQuestions({ subject: opts.subject, year: opts.year, count: 60 });
  const search = opts.search?.trim().toLowerCase();
  const list = search
    ? body.questions.filter((q) => q.questionText.toLowerCase().includes(search))
    : body.questions;
  return list;
}

/** Same as fetchQuestions but returns the source report too. */
export async function fetchQuestionsWithStatus(opts: {
  subject?: string;
  year?: number | string;
} = {}): Promise<ApiResponse> {
  return getQuestions({ subject: opts.subject, year: opts.year, count: 60 });
}

export interface NewsPostLite {
  id: string;
  title: string;
  category: string;
  schoolName: string;
  date: string;
  commentsCount: number;
  summary: string;
}

export async function fetchNewsPosts(): Promise<NewsPostLite[]> {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('news_posts')
    .select('*')
    .order('published_at', { ascending: false })
    .limit(30);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    schoolName: row.school_name || 'AceUTME',
    date: new Date(row.published_at).toLocaleDateString('en-NG', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    commentsCount: 0,
    summary: row.summary,
  }));
}

export const LOCAL_SEED_COUNT = QUESTIONS.length;

export interface LeaderboardRow {
  rank: number;
  displayName: string;
  totalScore: number;
  maxScore: number;
  subjects: string[];
  timeTakenSeconds: number;
}

/**
 * Real leaderboard from public.cbt_attempts via the public_leaderboard RPC.
 * Returns only opt-in rows and only public columns — no user ids, no emails.
 * Empty is the honest default; the UI says so rather than inventing names.
 */
export async function fetchLeaderboard(limit = 10): Promise<LeaderboardRow[]> {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase.rpc('public_leaderboard', { lim: limit });
  if (error || !data) return [];

  return (data as Record<string, unknown>[]).map((row) => ({
    rank: Number(row.rank) || 0,
    displayName: String(row.display_name ?? 'Anonymous'),
    totalScore: Number(row.total_score) || 0,
    maxScore: Number(row.max_score) || 400,
    subjects: Array.isArray(row.subjects) ? (row.subjects as string[]) : [],
    timeTakenSeconds: Number(row.time_taken_seconds) || 0,
  }));
}
