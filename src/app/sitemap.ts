import type { MetadataRoute } from 'next';
import { SUBJECT_CATALOGUE } from '@/data/subjects';
import { SUBJECTS_WITH_SYLLABUS } from '@/data/syllabus';
import { scrapedCoverage, scrapedYears } from '@/lib/scraped';
import { INSTITUTIONS } from '@/data/institutions';

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://aceutme-ng.vercel.app';

/**
 * Sitemap — this is the actual growth channel.
 * Every institution and subject page is a separate Google entry point.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Fixed build-time date — `new Date()` at request time is not allowed under
  // cacheComponents and makes the sitemap unstable.
  const now = new Date('2026-01-01T00:00:00Z');

  const core: MetadataRoute.Sitemap = ['', '/cbt', '/classroom', '/novel', '/schools', '/practice', '/news', '/legal'].map(
    (path) => ({
      url: `${BASE}${path}`,
      lastModified: now,
      changeFrequency: path === '' ? 'daily' : 'weekly',
      priority: path === '' ? 1 : 0.8,
    }),
  );

  const subjects: MetadataRoute.Sitemap = SUBJECT_CATALOGUE.flatMap((s) => [
    {
      url: `${BASE}/practice/${s.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    // Only subjects that actually have a syllabus page — a sitemap entry that
    // 404s is a promise to Google we cannot keep.
    ...(SUBJECTS_WITH_SYLLABUS.includes(s.slug)
      ? [
          {
            url: `${BASE}/practice/${s.slug}/topics`,
            lastModified: now,
            changeFrequency: 'weekly' as const,
            priority: 0.65,
          },
        ]
      : []),
  ]);

  // Past-question pages — only for subjects/years that actually hold questions.
  // A sitemap entry that 404s is a broken promise to Google (shipped once already).
  const pastQuestions: MetadataRoute.Sitemap = scrapedCoverage().flatMap((c) => [
    {
      url: `${BASE}/practice/${c.subject}/past-questions`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    ...scrapedYears(c.subject).map((y) => ({
      url: `${BASE}/practice/${c.subject}/past-questions/${y}`,
      lastModified: now,
      changeFrequency: 'yearly' as const,
      priority: 0.7,
    })),
  ]);

  const schools: MetadataRoute.Sitemap = INSTITUTIONS.map((i) => ({
    url: `${BASE}/schools/${i.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...core, ...subjects, ...pastQuestions, ...schools];
}
