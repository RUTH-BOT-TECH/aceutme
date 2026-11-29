/**
 * One question shape for the whole app, plus the normalisers.
 *
 * Subject identity is the ALOC `slug` (see src/data/subjects.ts). Getting that
 * slug wrong is what made the first integration silently return nothing:
 * "Use of English" is `english-language`, CRS is `crk`.
 */

import {
  SUBJECT_CATALOGUE,
  canonicalSubject,
  subjectName as catalogueName,
  getSubject,
  type ExamSlug,
  type SubjectMeta,
} from '@/data/subjects';
import { fetchAlocQuestions, isAlocConfigured, type AlocQuestion } from './aloc';

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface Question {
  id: string;
  examType: 'JAMB' | 'WAEC' | 'NECO' | 'POST-UTME';
  /** ALOC slug, e.g. 'english-language'. */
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

  const keys = Object.keys(options) as OptionKey[];
  if (keys.length < 2) return null;

  const answer = String(q.correctAnswer ?? '').toUpperCase() as OptionKey;
  if (!VALID_KEYS.has(answer) || !options[answer]) return null;

  return {
    id: String(q.id),
    examType: EXAM_LABEL[String(q.examType).toLowerCase()] ?? 'JAMB',
    subject: fallbackSubject ?? (q.subject ? String(q.subject) : 'general'),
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

const EXAM_TYPES = ['JAMB', 'WAEC', 'NECO', 'POST-UTME'] as const;

function toExamType(raw: unknown): Question['examType'] {
  const up = String(raw ?? 'JAMB').toUpperCase().replace(/_/g, '-');
  // 'POST_UTME' -> 'POST-UTME'. A blind cast here puts an invalid value into a
  // union type and the UI prints it as-is.
  return (EXAM_TYPES as readonly string[]).includes(up) ? (up as Question['examType']) : 'JAMB';
}

/** Supabase row (snake_case, flat options) → Question. */
export function rowToQuestion(row: Record<string, unknown>): Question | null {
  const options: Partial<Record<OptionKey, string>> = {};
  const map: Record<OptionKey, string> = {
    A: 'option_a',
    B: 'option_b',
    C: 'option_c',
    D: 'option_d',
    E: 'option_e',
  };
  for (const [key, col] of Object.entries(map) as [OptionKey, string][]) {
    const v = row[col];
    if (typeof v === 'string' && v.trim()) options[key] = v.trim();
  }

  const answer = String(row.correct_option ?? '').toUpperCase() as OptionKey;
  const text = typeof row.question_text === 'string' ? row.question_text : '';
  if (!text || !VALID_KEYS.has(answer) || !options[answer]) return null;

  return {
    id: String(row.id),
    examType: toExamType(row.exam_type),
    // Rows written before the catalogue switch carry display names; storing the
    // slug keeps every downstream filter and badge consistent.
    subject: subjectToSlug(typeof row.subject === 'string' ? row.subject : 'general'),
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
    subject: q.subject,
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
    source: q.source ?? 'aloc',
  };
}

export interface QuestionResult {
  questions: Question[];
  source: Question['source'];
  degraded?: { reason: string; message: string; missingKey?: boolean };
}

/** Pull one page of questions straight from ALOC (server side only). */
export async function fetchAlocPage(opts: {
  subject: string;
  examType?: ExamSlug;
  year?: number;
  random?: boolean;
  limit?: number;
  cursor?: string;
}): Promise<QuestionResult> {
  // ALOC only accepts its own slug — "Use of English" is nowhere in its index,
  // and passing a display name silently returns an empty page.
  const res = await fetchAlocQuestions({ ...opts, subject: subjectToSlug(opts.subject) });

  if (!res.ok) {
    return {
      questions: [],
      source: 'aloc',
      degraded: {
        reason: res.reason ?? 'network',
        message: res.message ?? 'ALOC did not answer.',
        missingKey: res.reason === 'no_key',
      },
    };
  }

  const questions = res.data
    .map((q) => normaliseAlocQuestion(q, subjectToSlug(opts.subject)))
    .filter((q): q is Question => q !== null);

  return { questions, source: 'aloc' };
}

export function alocKeyState(): { configured: boolean; missing: boolean } {
  const configured = isAlocConfigured();
  return { configured, missing: !configured };
}

// ── catalogue re-exports, so pages import from one place ──────────────────
export {
  SUBJECT_CATALOGUE,
  getSubject,
  groupedCatalogue,
  SUBJECT_PRESETS,
  TOTAL_QUESTIONS,
} from '@/data/subjects';
export type { SubjectMeta, ExamSlug };

/** Display name for a subject slug. */
export function subjectLabel(slug: string): string {
  return catalogueName(slug);
}

/** Backwards-compatible alias used by a few older components. */
export const SUBJECTS = SUBJECT_CATALOGUE.map((s) => s.slug);
export function subjectToSlug(subject: string): string {
  return canonicalSubject(subject);
}
export function slugToSubject(slug: string): string {
  return catalogueName(slug);
}

/**
 * Human-readable label for whatever a question/subject value happens to be.
 *
 * Question.subject is the ALOC slug, but display names still reach the UI from
 * old rows and from the seed. Accepting both here means the badge can never
 * print a raw slug like "english-language" at a student.
 */
export function subjectDisplay(value: string): string {
  return catalogueName(value);
}
