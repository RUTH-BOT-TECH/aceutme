/**
 * Access to harvested past questions.
 *
 * These are real JAMB past questions collected from SchoolNGR's public classroom
 * (robots.txt allows crawling). They are used with attribution and every question
 * keeps its `source_url`; the UI shows it. Only the question text and options are
 * taken — no third-party explanation prose is reproduced.
 *
 * Importing JSON directly keeps them on the server bundle so pages stay static.
 */

import scraped from '@/data/scraped-questions.json';
import type { Question } from '@/lib/questions';

export interface ScrapedRow {
  question: string;
  options: Record<string, string>;
  answer: 'A' | 'B' | 'C' | 'D' | 'E';
  subject: string;
  year: number;
  examType: string;
  source: string;
  source_url: string;
  attribution: string;
  /** Published worked solution, when the source page has one. */
  explanation?: string;
}

const ROWS = (scraped as { questions: ScrapedRow[] }).questions ?? [];

export const SCRAPED_COUNT = ROWS.length;

export const SCRAPED_GENERATED_AT = (scraped as { generated_at?: string }).generated_at ?? null;

/** How many rows carry a worked solution — shown honestly on the page. */
export function scrapedSolved(subject?: string): number {
  return ROWS.filter((r) => r.explanation && (!subject || r.subject === subject)).length;
}

/** Subjects that actually have questions, with counts and year ranges. */
export function scrapedCoverage(): Array<{
  subject: string;
  count: number;
  minYear: number;
  maxYear: number;
}> {
  const map = new Map<string, { count: number; minYear: number; maxYear: number }>();
  for (const r of ROWS) {
    if (!r.answer || !r.options?.[r.answer]) continue;
    const cur = map.get(r.subject);
    if (!cur) {
      map.set(r.subject, { count: 1, minYear: r.year, maxYear: r.year });
    } else {
      cur.count++;
      cur.minYear = Math.min(cur.minYear, r.year);
      cur.maxYear = Math.max(cur.maxYear, r.year);
    }
  }
  return [...map.entries()]
    .map(([subject, v]) => ({ subject, ...v }))
    .sort((a, b) => b.count - a.count);
}

/** All rows for a subject, optionally restricted to a year. */
export function scrapedFor(subject: string, year?: number): ScrapedRow[] {
  return ROWS.filter(
    (r) => r.subject === subject && r.answer && r.options?.[r.answer] && (!year || r.year === year),
  );
}

/** Which years exist for a subject, newest first. */
export function scrapedYears(subject: string): number[] {
  return [...new Set(scrapedFor(subject).map((r) => r.year))].sort((a, b) => b - a);
}

/** Every subject/year pair that has questions — for generateStaticParams. */
export function scrapedIndex(): Array<{ subject: string; year: string }> {
  return scrapedCoverage().flatMap((c) =>
    scrapedYears(c.subject).map((year) => ({ subject: c.subject, year: String(year) })),
  );
}

/** Deterministic shuffle so a page render is stable but not in file order. */
function seededShuffle<T>(arr: T[], seed: number): T[] {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Convert to the app's Question shape.
 *
 * `correctOption` is always present — this is a hard requirement. Any row whose
 * marked answer does not exist among its options is filtered out at load time
 * rather than shown with a missing answer.
 */
export function toQuestion(r: ScrapedRow, index: number): Question {
  return {
    id: `sn-${r.subject}-${r.year}-${index}`,
    examType: 'JAMB',
    subject: r.subject,
    year: r.year,
    questionText: r.question,
    options: r.options,
    correctOption: r.answer,
    explanation: r.explanation ?? '',
    passage: null,
    imageUrl: null,
    topic: null,
    difficulty: undefined,
    source: 'aloc' as Question['source'],
  };
}

export function scrapedQuestions(opts: {
  subject: string;
  year?: number;
  limit?: number;
  seed?: number;
}): Question[] {
  const rows = scrapedFor(opts.subject, opts.year);
  const shuffled = opts.seed ? seededShuffle(rows, opts.seed) : rows;
  const limited = opts.limit ? shuffled.slice(0, opts.limit) : shuffled;
  return limited.map((r, i) => toQuestion(r, i));
}
