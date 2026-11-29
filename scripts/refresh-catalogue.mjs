#!/usr/bin/env node
/**
 * scripts/refresh-catalogue.mjs
 *
 * Re-reads ALOC's public coverage endpoint and prints an up-to-date subject
 * catalogue. No API key required (Discovery tier is 0 credits).
 *
 * Use this whenever ALOC adds subjects, then paste the output into
 * src/data/subjects.ts.
 */

const URL = 'https://dev.aloc.com.ng/api/v1/coverage';

const res = await fetch(URL, { headers: { Accept: 'application/json' } });
if (!res.ok) {
  console.error(`✖ ALOC coverage responded ${res.status}`);
  process.exit(1);
}

const { data } = await res.json();
const summary = data.summary ?? {};
const bodies = data.examBodies ?? [];

/** Merge the same subject across exam bodies. */
const merged = new Map();

for (const body of bodies) {
  const exam = String(body.name ?? '')
    .toLowerCase()
    .replace(/\s*\/.*$/, '')
    .replace(/s$/, '')
    .replace('-', '_');

  for (const s of body.subjects ?? []) {
    const slug = s.slug ?? s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (!merged.has(slug)) {
      merged.set(slug, {
        slug,
        name: s.name,
        exams: new Set(),
        questionCount: 0,
        minYear: 9999,
        maxYear: 0,
      });
    }
    const m = merged.get(slug);
    m.exams.add(exam === 'post_utme' ? 'post_utme' : exam);
    m.questionCount += s.questionCount ?? 0;
    m.minYear = Math.min(m.minYear, s.minYear ?? 9999);
    m.maxYear = Math.max(m.maxYear, s.maxYear ?? 0);
  }
}

console.log('\n=== ALOC coverage summary ===');
console.log(`  questions : ${summary.totalQuestions}`);
console.log(`  subjects  : ${summary.totalDistinctSubjects}`);
console.log(`  years     : ${summary.minYear}–${summary.maxYear}`);
console.log(`  audited   : ${summary.lastAuditTimestamp}\n`);

const rows = [...merged.values()].sort((a, b) => b.questionCount - a.questionCount);

console.log('=== subjects ===');
for (const r of rows) {
  console.log(
    `  ${r.slug.padEnd(24)} ${String(r.questionCount).padStart(6)}  ${String(r.minYear)}-${String(
      r.maxYear,
    ).padEnd(5)} ${r.name.padEnd(30)} [${[...r.exams].join(', ')}]`,
  );
}

console.log('\n=== paste into src/data/subjects.ts ===');
for (const r of rows) {
  console.log(`  {
    slug: '${r.slug}',
    name: '${r.name}',
    alocName: '${r.name}',
    category: 'TODO', // sciences | arts | commercial | languages | general
    exams: [${[...r.exams].map((e) => `'${e}'`).join(', ')}],
    questionCount: ${r.questionCount},
    minYear: ${r.minYear},
    maxYear: ${r.maxYear},
  },`);
}
console.log();
