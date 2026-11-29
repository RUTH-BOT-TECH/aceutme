import type { MetadataRoute } from 'next';
import { SUBJECTS, subjectToSlug } from '@/lib/questions';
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

  const core: MetadataRoute.Sitemap = ['', '/cbt', '/classroom', '/schools', '/practice', '/news', '/legal'].map(
    (path) => ({
      url: `${BASE}${path}`,
      lastModified: now,
      changeFrequency: path === '' ? 'daily' : 'weekly',
      priority: path === '' ? 1 : 0.8,
    }),
  );

  const subjects: MetadataRoute.Sitemap = SUBJECTS.map((s) => ({
    url: `${BASE}/practice/${subjectToSlug(s)}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const schools: MetadataRoute.Sitemap = INSTITUTIONS.map((i) => ({
    url: `${BASE}/schools/${i.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...core, ...subjects, ...schools];
}
