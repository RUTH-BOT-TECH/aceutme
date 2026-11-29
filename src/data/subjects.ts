/**
 * The subject catalogue — generated from ALOC's public coverage endpoint
 * (GET https://dev.aloc.com.ng/api/v1/coverage, no key needed).
 *
 * `slug` is the exact ALOC `subject` query value. Getting this wrong is what
 * made the first integration return nothing: "Use of English" is `english-language`,
 * CRS is `crk`, and so on.
 *
 * Counts and year ranges were read from the live dataset on 2026-11-29.
 * Re-check with: node scripts/refresh-catalogue.mjs
 */

export type ExamSlug = 'jamb' | 'waec' | 'neco' | 'post_utme';

export interface SubjectMeta {
  slug: string;
  /** What we show in the UI. */
  name: string;
  /** ALOC's own name, kept for reference and search. */
  alocName: string;
  category: 'sciences' | 'arts' | 'commercial' | 'languages' | 'general';
  exams: ExamSlug[];
  questionCount: number;
  minYear: number;
  maxYear: number;
}

export const SUBJECT_CATALOGUE: SubjectMeta[] = [
  {
    slug: 'english-language',
    name: 'English Language',
    alocName: 'English Language',
    category: 'languages',
    exams: ['jamb'],
    questionCount: 1798,
    minYear: 2000,
    maxYear: 2022,
  },
  {
    slug: 'government',
    name: 'Government',
    alocName: 'Government',
    category: 'arts',
    exams: ['jamb', 'waec', 'neco', 'post_utme'],
    questionCount: 1730,
    minYear: 1988,
    maxYear: 2026,
  },
  {
    slug: 'accounting',
    name: 'Accounting',
    alocName: 'Accounting',
    category: 'commercial',
    exams: ['jamb', 'waec', 'post_utme'],
    questionCount: 1720,
    minYear: 1997,
    maxYear: 2025,
  },
  {
    slug: 'mathematics',
    name: 'Mathematics',
    alocName: 'Mathematics',
    category: 'sciences',
    exams: ['jamb', 'waec', 'post_utme'],
    questionCount: 1380,
    minYear: 2000,
    maxYear: 2026,
  },
  {
    slug: 'chemistry',
    name: 'Chemistry',
    alocName: 'Chemistry',
    category: 'sciences',
    exams: ['jamb'],
    questionCount: 1234,
    minYear: 2001,
    maxYear: 2026,
  },
  {
    slug: 'physics',
    name: 'Physics',
    alocName: 'Physics',
    category: 'sciences',
    exams: ['jamb', 'post_utme'],
    questionCount: 1196,
    minYear: 2004,
    maxYear: 2026,
  },
  {
    slug: 'crk',
    name: 'Christian Religious Studies',
    alocName: 'Christian Religious Studies',
    category: 'arts',
    exams: ['jamb', 'waec', 'post_utme'],
    questionCount: 1018,
    minYear: 2005,
    maxYear: 2019,
  },
  {
    slug: 'commerce',
    name: 'Commerce',
    alocName: 'Commerce',
    category: 'commercial',
    exams: ['jamb', 'waec', 'neco'],
    questionCount: 886,
    minYear: 1990,
    maxYear: 2016,
  },
  {
    slug: 'economics',
    name: 'Economics',
    alocName: 'Economics',
    category: 'commercial',
    exams: ['jamb', 'waec', 'post_utme'],
    questionCount: 705,
    minYear: 2001,
    maxYear: 2012,
  },
  {
    slug: 'literature-in-english',
    name: 'Literature in English',
    alocName: 'Literature in English',
    category: 'arts',
    exams: ['jamb', 'waec', 'post_utme'],
    questionCount: 557,
    minYear: 2008,
    maxYear: 2020,
  },
  {
    slug: 'geography',
    name: 'Geography',
    alocName: 'Geography',
    category: 'general',
    exams: ['jamb', 'waec', 'post_utme'],
    questionCount: 436,
    minYear: 2014,
    maxYear: 2020,
  },
  {
    slug: 'civic-education',
    name: 'Civic Education',
    alocName: 'Civic Education',
    category: 'general',
    exams: ['waec', 'neco'],
    questionCount: 436,
    minYear: 2011,
    maxYear: 2016,
  },
  {
    slug: 'biology',
    name: 'Biology',
    alocName: 'Biology',
    category: 'sciences',
    exams: ['jamb'],
    questionCount: 383,
    minYear: 2003,
    maxYear: 2012,
  },
  {
    slug: 'insurance',
    name: 'Insurance',
    alocName: 'Insurance',
    category: 'commercial',
    exams: ['waec'],
    questionCount: 342,
    minYear: 2010,
    maxYear: 2015,
  },
  {
    slug: 'history',
    name: 'History',
    alocName: 'History',
    category: 'arts',
    exams: ['waec'],
    questionCount: 50,
    minYear: 2013,
    maxYear: 2013,
  },
];

export const TOTAL_QUESTIONS = SUBJECT_CATALOGUE.reduce((n, s) => n + s.questionCount, 0);

export interface SubjectGroup {
  key: SubjectMeta['category'];
  label: string;
  blurb: string;
  subjects: SubjectMeta[];
}

const GROUP_META: Record<SubjectMeta['category'], { label: string; blurb: string }> = {
  languages: { label: 'Languages', blurb: 'Compulsory for every UTME candidate.' },
  sciences: { label: 'Sciences', blurb: 'For science-track candidates.' },
  commercial: { label: 'Commercial', blurb: 'For commercial and management-track candidates.' },
  arts: { label: 'Arts & Humanities', blurb: 'For arts-track candidates.' },
  general: { label: 'General', blurb: 'Frequently required alongside a core subject.' },
};

/** Grouped for the subject picker — a flat list of 15 is hard to scan. */
export function groupedCatalogue(): SubjectGroup[] {
  const order: SubjectMeta['category'][] = ['languages', 'sciences', 'commercial', 'arts', 'general'];
  return order
    .map((key) => ({
      key,
      label: GROUP_META[key].label,
      blurb: GROUP_META[key].blurb,
      subjects: SUBJECT_CATALOGUE.filter((s) => s.category === key).sort(
        (a, b) => b.questionCount - a.questionCount,
      ),
    }))
    .filter((g) => g.subjects.length > 0);
}

export function getSubject(slug: string): SubjectMeta | undefined {
  return SUBJECT_CATALOGUE.find((s) => s.slug === slug);
}

/**
 * Legacy display names that slugifying gets wrong.
 *
 * "Use of English" slugifies to `use-of-english`, but ALOC and the catalogue
 * call it `english-language`. Without this the English seed and any row written
 * before the catalogue switch become unreachable — they filter as zero.
 */
const SUBJECT_ALIASES: Record<string, string> = {
  'use of english': 'english-language',
  'english': 'english-language',
  'english language': 'english-language',
  'use-of-english': 'english-language',
  'english studies': 'english-language',
  'crs': 'crk',
  'christian religious studies': 'crk',
  'christian religious knowledge': 'crk',
  'crk': 'crk',
  'principles of accounts': 'accounting',
  'accounts': 'accounting',
  'literature': 'literature-in-english',
  'civic': 'civic-education',
};

/** Resolve any slug, display name, or legacy spelling to a catalogue slug. */
export function canonicalSubject(value: string): string {
  const raw = (value ?? '').trim();
  if (!raw) return raw;

  const lower = raw.toLowerCase();
  const direct = SUBJECT_CATALOGUE.find(
    (s) => s.slug === lower || s.name.toLowerCase() === lower || s.alocName.toLowerCase() === lower,
  );
  if (direct) return direct.slug;

  const aliased = SUBJECT_ALIASES[lower];
  if (aliased) return aliased;

  // Already a slug-shaped string we simply don't have a catalogue entry for.
  return lower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function subjectName(slug: string): string {
  return getSubject(slug)?.name ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** The four most-practised combinations, offered as one-tap presets. */
export const SUBJECT_PRESETS = [
  {
    id: 'science',
    label: 'Science',
    subjects: ['english-language', 'biology', 'chemistry', 'physics'],
  },
  {
    id: 'social',
    label: 'Social Science',
    subjects: ['english-language', 'government', 'economics', 'geography'],
  },
  {
    id: 'commercial',
    label: 'Commercial',
    subjects: ['english-language', 'accounting', 'commerce', 'economics'],
  },
  {
    id: 'arts',
    label: 'Arts',
    subjects: ['english-language', 'literature-in-english', 'crk', 'government'],
  },
] as const;
