/**
 * ALOC Station API client — https://dev.aloc.com.ng/api/v1
 *
 * Verified against the live OpenAPI spec (2026-11):
 *   GET /questions?subject&examType&year&topic&difficulty&random&cursor&limit
 *   GET /subjects?examType&category&search&sort&includeBreakdown
 *   GET /subjects/{subject}/topics
 *   GET /subjects/{subject}/years
 *   POST /questions/{id}/explain
 *
 * Auth: header  X-API-Key: aloc_live_...
 * Response envelope: { data, pagination: { nextCursor, hasMore }, meta: { creditsUsed, creditsRemaining } }
 * Rate limits are returned in headers: X-RateLimit-Remaining, X-Credits-Remaining, Retry-After.
 *
 * SERVER ONLY — never import this from a client component, the key would leak.
 */

export const ALOC_BASE = 'https://dev.aloc.com.ng/api/v1';

/** ALOC examType enum, verbatim from the spec. */
export type AlocExamType = 'waec' | 'neco' | 'jamb' | 'post_utme' | 'state';

export interface AlocQuestion {
  id: string;
  text: string;
  options: Record<string, string>; // { a, b, c, d } sometimes e
  correctAnswer: 'a' | 'b' | 'c' | 'd' | 'e';
  examType: AlocExamType;
  subject: string;
  year: number;
  country: string;
  educationLevel?: string;
  classLevel?: string | null;
  section?: string | null;      // reading passage for English / Literature
  imageUrl?: string | null;     // diagram questions — must be rendered
  hasPassage?: boolean;
  category?: string | null;     // passage group id, e.g. "passage-a"
  institution?: string | null;
  state?: string | null;
  questionNumber?: number | null;
  provenance?: { contentSource?: string; reviewStatus?: string };
  metadata?: {
    topic?: string | null;
    subtopic?: string | null;
    difficultyScore?: number;
    estimatedTime?: number;
    tags?: string[];
    learningObjectives?: string[];
    curriculumAlignment?: string | null;
    needsReview?: boolean;
  };
}

export interface AlocSubject {
  name: string;
  displayName?: string;
  code?: string;
  category?: string;
  questionCount?: number;
  yearRange?: { min?: number; max?: number };
}

interface Envelope<T> {
  data: T[];
  pagination?: { nextCursor: string | null; hasMore: boolean };
  meta?: { creditsUsed?: number; creditsRemaining?: number; tier?: string };
}

export interface AlocCallResult<T> {
  ok: boolean;
  /** Machine-readable failure so the UI never has to guess. */
  reason?: 'no_key' | 'unauthorized' | 'forbidden' | 'rate_limited' | 'bad_request' | 'network' | 'empty' | 'server';
  status?: number;
  data: T[];
  pagination?: { nextCursor: string | null; hasMore: boolean };
  creditsRemaining?: number;
  message?: string;
}

export function getAlocKey(): string | null {
  const key = process.env.ALOC_API_KEY || process.env.ALOC_ACCESS_TOKEN || '';
  return key.trim() ? key.trim() : null;
}

export function isAlocConfigured(): boolean {
  return getAlocKey() !== null;
}

function describeStatus(status: number): AlocCallResult<never>['reason'] {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 429) return 'rate_limited';
  if (status === 400) return 'bad_request';
  if (status >= 500) return 'server';
  return 'network';
}

/** One authenticated GET against ALOC. Never throws — every failure is reported. */
async function alocGet<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined>,
): Promise<AlocCallResult<T>> {
  const key = getAlocKey();
  if (!key) {
    return { ok: false, reason: 'no_key', data: [], message: 'ALOC_API_KEY is not set on the server.' };
  }

  const url = new URL(ALOC_BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    url.searchParams.set(k, String(v));
  }

  let res: Response;
  try {
    res = await fetch(url.toString(), {
      headers: { 'X-API-Key': key, Accept: 'application/json' },
      // Questions are historical — a long revalidate keeps credit spend down.
      next: { revalidate: 60 * 60 * 12 },
    });
  } catch (err) {
    return {
      ok: false,
      reason: 'network',
      data: [],
      message: err instanceof Error ? err.message : 'Network request to ALOC failed.',
    };
  }

  const creditsRemaining = Number(res.headers.get('X-Credits-Remaining') ?? '') || undefined;

  if (!res.ok) {
    let message = `ALOC responded ${res.status}.`;
    try {
      const body = (await res.json()) as { error?: string; message?: string };
      if (body?.message || body?.error) message = `${body.error ?? ''} ${body.message ?? ''}`.trim();
    } catch {
      /* body was not JSON — keep the status message */
    }
    return { ok: false, reason: describeStatus(res.status), status: res.status, data: [], message, creditsRemaining };
  }

  let body: Envelope<T>;
  try {
    body = (await res.json()) as Envelope<T>;
  } catch {
    return { ok: false, reason: 'server', status: res.status, data: [], message: 'ALOC returned malformed JSON.' };
  }

  const data = Array.isArray(body?.data) ? body.data : [];
  return {
    ok: true,
    status: res.status,
    data,
    pagination: body?.pagination,
    creditsRemaining: body?.meta?.creditsRemaining ?? creditsRemaining,
  };
}

/**
 * Fetch questions. ALOC requires at least one of subject / examType / year —
 * an unfiltered call is rejected by design.
 */
export function fetchAlocQuestions(opts: {
  subject?: string;
  examType?: AlocExamType;
  year?: number;
  topic?: string;
  difficulty?: number;
  random?: boolean;
  excludePassages?: boolean;
  limit?: number;
  cursor?: string;
}): Promise<AlocCallResult<AlocQuestion>> {
  return alocGet<AlocQuestion>('/questions', {
    subject: opts.subject,
    examType: opts.examType,
    year: opts.year,
    topic: opts.topic,
    difficulty: opts.difficulty,
    random: opts.random,
    excludePassages: opts.excludePassages,
    limit: Math.min(Math.max(opts.limit ?? 15, 1), 15),
    cursor: opts.cursor,
  });
}

export function fetchAlocSubjects(examType?: AlocExamType): Promise<AlocCallResult<AlocSubject>> {
  return alocGet<AlocSubject>('/subjects', { examType, includeBreakdown: false, sort: 'name:asc' });
}

export function fetchAlocTopics(subject: string, examType?: AlocExamType) {
  return alocGet<{ topic: string; questionCount?: number }>(`/subjects/${encodeURIComponent(subject)}/topics`, {
    examType,
  });
}

export function fetchAlocYears(subject: string, examType?: AlocExamType) {
  return alocGet<{ year: number; questionCount?: number }>(`/subjects/${encodeURIComponent(subject)}/years`, {
    examType,
  });
}

/** L3 explanations cost 10 credits — only call on explicit user action. */
export function fetchAlocExplanation(questionId: string) {
  const key = getAlocKey();
  if (!key) return Promise.resolve({ ok: false as const, reason: 'no_key' as const, message: 'ALOC_API_KEY is not set.' });

  return fetch(`${ALOC_BASE}/questions/${encodeURIComponent(questionId)}/explain`, {
    method: 'POST',
    headers: { 'X-API-Key': key, Accept: 'application/json' },
  })
    .then(async (res) => {
      if (!res.ok) return { ok: false as const, reason: describeStatus(res.status), message: `ALOC responded ${res.status}.` };
      return { ok: true as const, body: (await res.json()) as unknown };
    })
    .catch((err: unknown) => ({
      ok: false as const,
      reason: 'network' as const,
      message: err instanceof Error ? err.message : 'Network failure.',
    }));
}
