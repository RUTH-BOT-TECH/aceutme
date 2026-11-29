/**
 * One question shape for the whole app.
 *
 * The app speaks `Question` (A–E options). Anything coming from ALOC or Supabase
 * is normalised here, so the pages never have to know which source answered.
 */

import {
  fetchAlocQuestions,
  isAlocConfigured,
  type AlocQuestion,
  type AlocExamType,
} from './aloc';

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface Question {
  id: string;
  examType: 'JAMB' | 'WAEC' | 'NECO' | 'POST-UTME';
  subject: string;
  year: number;
  questionText: string;
  options: Partial<Record<OptionKey, string>>;
  correctOption: OptionKey;
  explanation: string;
  /** Reading passage for English/Literature — render above the question. */
  passage?: string | null;
  /** Diagram questions must render this or the question is unanswerable. */
  imageUrl?: string | null;
  topic?: string | null;
  difficulty?: number;
  source?: 'aloc' | 'supabase' | 'local';
}

/** The seven subjects the CBT screen offers, mapped to ALOC's slugs. */
export const SUBJECTS = [
  'Use of English',
  'Mathematics',
  'Biology',
  'Chemistry',
  'Physics',
  'Economics',
  'Government',
] as const;

export type SubjectName = (typeof SUBJECTS)[number];

export const SUBJECT_SLUGS: Record<string, string> = {
  'Use of English': 'english',
  Mathematics: 'mathematics',
  Biology: 'biology',
  Chemistry: 'chemistry',
  Physics: 'physics',
  Economics: 'economics',
  Government: 'government',
  'Agricultural Science': 'agricultural-science',
  'Literature in English': 'literature-in-english',
  Commerce: 'commerce',
  'Principles of Accounts': 'principles-of-accounts',
  'Christian Religious Studies': 'christian-religious-studies',
  'Islamic Religious Studies': 'islamic-religious-studies',
  Geography: 'geography',
  History: 'history',
  Government2: 'government',
  'Further Mathematics': 'further-mathematics',
  'Computer Studies': 'computer-studies',
};

/** Reverse: ALOC slug → the label the UI shows. */
export function slugToSubject(slug: string): string {
  const hit = Object.entries(SUBJECT_SLUGS).find(([, s]) => s === slug);
  return hit ? hit[0] : slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function subjectToSlug(subject: string): string {
  return SUBJECT_SLUGS[subject] ?? subject.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const EXAM_LABEL: Record<string, Question['examType']> = {
  jamb: 'JAMB',
  waec: 'WAEC',
  neco: 'NECO',
  post_utme: 'POST-UTME',
  state: 'JAMB',
};

const VALID_KEYS = new Set<OptionKey>(['A', 'B', 'C', 'D', 'E']);

/** Turn one ALOC payload into the app's Question. Drops questions it cannot render. */
export function normaliseAlocQuestion(q: AlocQuestion, fallbackSubject?: string): Question | null {
  if (!q?.id || !q?.text) return null;

  const options: Partial<Record<OptionKey, string>> = {};
  for (const [rawKey, value] of Object.entries(q.options ?? {})) {
    const key = rawKey.toUpperCase() as OptionKey;
    if (VALID_KEYS.has(key) && typeof value === 'string' && value.trim()) {
      options[key] = value.trim();
    }
  }

  // A question needs at least two options and an answer that actually exists.
  const keys = Object.keys(options) as OptionKey[];
  if (keys.length < 2) return null;

  const answer = String(q.correctAnswer ?? '').toUpperCase() as OptionKey;
  if (!VALID_KEYS.has(answer) || !options[answer]) return null;

  return {
    id: String(q.id),
    examType: EXAM_LABEL[String(q.examType).toLowerCase()] ?? 'JAMB',
    subject: fallbackSubject ?? (q.subject ? slugToSubject(q.subject) : 'General'),
    year: Number(q.year) || 0,
    questionText: q.text.trim(),
    options,
    correctOption: answer,
    explanation: '',
    passage: q.section ?? null,
    imageUrl: q.imageUrl ?? null,
    topic: q.metadata?.topic ?? null,
    difficulty: q.metadata?.difficultyScore,
    source: 'aloc',
  };
}

/** Supabase row (snake_case, flat options) → Question. */
export function rowToQuestion(row: Record<string, unknown>): Question | null {
  const options: Partial<Record<OptionKey, string>> = {};
  const map: Record<OptionKey, string> = { A: 'option_a', B: 'option_b', C: 'option_c', D: 'option_d', E: 'option_e' };
  for (const [key, col] of Object.entries(map) as [OptionKey, string][]) {
    const v = row[col];
    if (typeof v === 'string' && v.trim()) options[key] = v.trim();
  }

  const answer = String(row.correct_option ?? '').toUpperCase() as OptionKey;
  const text = typeof row.question_text === 'string' ? row.question_text : '';
  if (!text || !VALID_KEYS.has(answer) || !options[answer]) return null;

  return {
    id: String(row.id),
    examType: (String(row.exam_type ?? 'JAMB').toUpperCase() as Question['examType']) ?? 'JAMB',
    subject: typeof row.subject === 'string' ? slugToSubject(row.subject) : 'General',
    year: Number(row.year) || 0,
    questionText: text,
    options,
    correctOption: answer,
    explanation: typeof row.explanation === 'string' ? row.explanation : '',
    passage: typeof row.section === 'string' ? row.section : null,
    imageUrl: typeof row.image_url === 'string' ? row.image_url : null,
    topic: typeof row.topic === 'string' ? row.topic : null,
    difficulty: Number(row.difficulty_score) || undefined,
    source: 'supabase',
  };
}

/** Question → Supabase row, for the sync job. */
export function questionToRow(q: Question) {
  return {
    external_id: q.id,
    exam_type: q.examType,
    subject: subjectToSlug(q.subject),
    year: q.year,
    question_text: q.questionText,
    option_a: q.options.A ?? null,
    option_b: q.options.B ?? null,
    option_c: q.options.C ?? null,
    option_d: q.options.D ?? null,
    option_e: q.options.E ?? null,
    correct_option: q.correctOption,
    explanation: q.explanation ?? '',
    section: q.passage ?? null,
    image_url: q.imageUrl ?? null,
    topic: q.topic ?? null,
    difficulty_score: q.difficulty ?? null,
    source: q.source,
  };
}

export interface QuestionResult {
  questions: Question[];
  source: Question['source'];
  /** Present when a live source was expected but could not answer. */
  degraded?: { reason: string; message: string; missingKey?: boolean };
}

/** Pull one page of questions straight from ALOC (server side only). */
export async function fetchAlocPage(opts: {
  subject: string;
  examType?: AlocExamType;
  year?: number;
  random?: boolean;
  limit?: number;
  cursor?: string;
}): Promise<QuestionResult> {
  const slug = subjectToSlug(opts.subject);
  const res = await fetchAlocQuestions({ ...opts, subject: slug });

  if (!res.ok) {
    return {
      questions: [],
      source: 'aloc',
      degraded: { reason: res.reason ?? 'network', message: res.message ?? 'ALOC did not answer.', missingKey: res.reason === 'no_key' },
    };
  }

  const questions = res.data
    .map((q) => normaliseAlocQuestion(q, opts.subject))
    .filter((q): q is Question => q !== null);

  return { questions, source: 'aloc' };
}

export function alocKeyState(): { configured: boolean; missing: boolean } {
  const configured = isAlocConfigured();
  return { configured, missing: !configured };
}
