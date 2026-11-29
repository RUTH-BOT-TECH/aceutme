#!/usr/bin/env node
/**
 * scripts/site-check.mjs — end-to-end verification of a running build.
 *
 * Usage:
 *   npx next build && npx next start -p 3114 &
 *   node scripts/site-check.mjs http://127.0.0.1:3114
 *
 * Checks: every route, real 404s, no fake content, sitemap integrity,
 * disclaimer presence, structured data, and honest API degradation.
 */

const BASE = (process.argv[2] ?? 'http://127.0.0.1:3114').replace(/\/$/, '');

let pass = 0;
let fail = 0;
const failures = [];

function ok(name, detail = '') {
  pass++;
  console.log(`  \x1b[32m✓\x1b[0m ${name}${detail ? ' — ' + detail : ''}`);
}
function no(name, detail = '') {
  fail++;
  failures.push(name + (detail ? ' — ' + detail : ''));
  console.log(`  \x1b[31m✗\x1b[0m ${name}${detail ? ' — ' + detail : ''}`);
}
function section(t) {
  console.log(`\n\x1b[1m${t}\x1b[0m`);
}

async function get(path) {
  const res = await fetch(BASE + path, { redirect: 'manual' });
  const text = await res.text();
  return { status: res.status, text };
}

const ALL_SUBJECTS = [
  'english-language',
  'government',
  'accounting',
  'mathematics',
  'chemistry',
  'physics',
  'crk',
  'commerce',
  'economics',
  'literature-in-english',
  'geography',
  'civic-education',
  'biology',
  'insurance',
  'history',
];

const VALID_ROUTES = [
  '/',
  '/cbt',
  '/classroom',
  '/dashboard',
  '/auth',
  '/news',
  '/legal',
  '/schools',
  '/schools/unilag',
  '/schools/oau',
  '/schools/yabatech',
  '/practice',
  ...ALL_SUBJECTS.map((s) => '/practice/' + s),
  '/sitemap.xml',
  '/robots.txt',
];

const INVALID_ROUTES = ['/schools/notreal', '/schools/harvard', '/practice/nope', '/practice/astrology'];

// A subject the app used to advertise but which does not exist in the catalogue.
const RETIRED_ROUTES = ['/practice/english', '/practice/use-of-english'];

// Content that must never appear — invented leaders, invented news, fake promos.
const FORBIDDEN = [
  'Chinedu Okafor',
  'Amina Bello',
  'Tobiloba Adeyemi',
  'Season 11',
  'UNILAG Releases 2026',
  'OAU Ile-Ife Announces',
  'UI Ibadan Opens Portal',
];

console.log(`\n\x1b[1mAceUTME · site check\x1b[0m  →  ${BASE}`);

// ── routes ──────────────────────────────────────────────────────────────────
section('Routes return 200');
for (const path of VALID_ROUTES) {
  const { status } = await get(path);
  status === 200 ? ok(path) : no(path, `got ${status}`);
}

// ── 404s ────────────────────────────────────────────────────────────────────
section('Unknown slugs return a real 404');
for (const path of INVALID_ROUTES) {
  const { status } = await get(path);
  status === 404 ? ok(path) : no(path, `got ${status} — soft 404`);
}

// ── retired slugs must 404 ─────────────────────────────────────────────────
section('Retired subject slugs return 404');
for (const path of RETIRED_ROUTES) {
  const { status } = await get(path);
  status === 404 ? ok(path) : no(path, `got ${status} — should be gone`);
}

// ── all subjects reachable from the index ──────────────────────────────────
section('Subject index lists the whole catalogue');
{
  const { text } = await get('/practice');
  let missing = 0;
  for (const slug of ALL_SUBJECTS) {
    if (!text.includes('/practice/' + slug)) {
      missing++;
      no('subject index missing ' + slug);
    }
  }
  if (missing === 0) ok('all ' + ALL_SUBJECTS.length + ' subjects linked from /practice');
}

// ── forbidden content ───────────────────────────────────────────────────────
section('No invented content anywhere');
for (const path of ['/', '/news', '/dashboard', '/classroom']) {
  const { text } = await get(path);
  const hits = FORBIDDEN.filter((f) => text.includes(f));
  hits.length === 0 ? ok(`${path} clean`) : no(`${path} contains fake data`, hits.join(', '));
}

// ── disclaimer ──────────────────────────────────────────────────────────────
section('Non-affiliation disclaimer is present');
for (const path of ['/', '/cbt', '/legal']) {
  const { text } = await get(path);
  const has = /not affiliated with|not affiliated, associated/i.test(text);
  has ? ok(`${path} carries disclaimer`) : no(`${path} missing disclaimer`);
}

// ── structured data ─────────────────────────────────────────────────────────
section('Structured data for search engines');
{
  const { text } = await get('/schools/unilag');
  text.includes('"@type":"FAQPage"') ? ok('school page has FAQPage schema') : no('school page missing FAQPage schema');
  const qs = (text.match(/"@type":"Question"/g) ?? []).length;
  qs >= 3 ? ok('FAQ has multiple questions', `${qs}`) : no('FAQ too thin', `${qs} questions`);
}
{
  const { text } = await get('/practice/english-language');
  text.includes('"@type":"LearningResource"')
    ? ok('subject page has LearningResource schema')
    : no('subject page missing schema');
}

// ── metadata ────────────────────────────────────────────────────────────────
section('Per-page metadata');
for (const [path, expect] of [
  ['/schools/unilag', 'UNILAG'],
  ['/practice/physics', 'Physics'],
]) {
  const { text } = await get(path);
  const title = text.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  title.includes(expect) ? ok(`${path} title is specific`, title) : no(`${path} generic title`, title);
}

// ── sitemap ─────────────────────────────────────────────────────────────────
section('Sitemap integrity');
{
  const { text, status } = await get('/sitemap.xml');
  if (status !== 200) {
    no('sitemap.xml reachable', String(status));
  } else {
    const locs = [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    ok('sitemap reachable', `${locs.length} urls`);

    // every URL in the sitemap must actually resolve
    let broken = 0;
    for (const loc of locs) {
      const path = loc.replace(/^https?:\/\/[^/]+/, '') || '/';
      const { status: s } = await get(path);
      if (s !== 200) {
        broken++;
        no(`sitemap lists a dead page: ${path}`, `got ${s}`);
      }
    }
    if (broken === 0) ok('every sitemap URL resolves');
  }
}

// ── API honesty ─────────────────────────────────────────────────────────────
section('Question API degrades honestly');
{
  const res = await fetch(`${BASE}/api/questions?subject=Mathematics&count=5`);
  const body = await res.json();
  ok('API responds', `source=${body.source}, total=${body.total}`);

  if (body.source === 'local') {
    body.degraded
      ? ok('fallback explains why', body.degraded.reason)
      : no('fell back to local without saying why');
  } else {
    ok('served from a live source', body.source);
  }

  const allHaveAnswer = (body.questions ?? []).every(
    (q) => q.correctOption && q.options?.[q.correctOption],
  );
  allHaveAnswer ? ok('every returned question has a valid answer') : no('some questions have no valid answer');

  const shapeOk = (body.questions ?? []).every((q) => q.id && q.questionText && q.subject);
  shapeOk ? ok('question shape is complete') : no('question shape incomplete');
}

// ── summary ─────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(58));
console.log(`  ${pass} passed, ${fail} failed`);
if (fail > 0) {
  console.log('\n  failures:');
  for (const f of failures) console.log(`    • ${f}`);
}
console.log('─'.repeat(58) + '\n');

process.exit(fail === 0 ? 0 : 1);
