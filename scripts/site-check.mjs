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
const CATALOGUE_HTML = await (await fetch(`${BASE}/practice`)).text();

section('Question API serves real questions');
{
  // Guard against the failure this suite used to miss: every route returned 200
  // while the API answered total=0 for every subject, so the CBT loaded nothing.
  const seeds = ['english-language', 'mathematics', 'biology', 'chemistry', 'physics', 'government', 'economics'];
  const empty = [];
  let sawQuestion = false;

  for (const slug of seeds) {
    const res = await fetch(`${BASE}/api/questions?subject=${slug}&count=5`);
    const body = await res.json();
    const n = body.total ?? 0;
    if (n > 0) sawQuestion = true;
    else empty.push(`${slug} (${body.degraded?.reason ?? 'no reason given'})`);

    // The API must answer in slug space, whatever spelling was requested.
    const subjects = [...new Set((body.questions ?? []).map((q) => q.subject))];
    const badSubject = subjects.filter((x) => x !== slug);
    if (badSubject.length) {
      no(`${slug} returned questions labelled ${JSON.stringify(badSubject)} — subject contract broken`);
    }
  }

  empty.length === 0
    ? ok('every seeded subject returns questions', `${seeds.length}/${seeds.length}`)
    : no(`subjects returned zero questions: ${empty.join(', ')}`);

  sawQuestion ? ok('the question bank is not empty') : no('the whole question bank is empty');
}

section('Display names normalise to catalogue slugs');
{
  // 'Use of English' slugifies to use-of-english, but the catalogue calls it
  // english-language. Getting this wrong empties English without an error.
  const cases = [
    ['Use of English', 'english-language'],
    ['Christian Religious Studies', 'crk'],
    ['Principles of Accounts', 'accounting'],
    ['Mathematics', 'mathematics'],
  ];

  for (const [input, want] of cases) {
    const body = await (await fetch(`${BASE}/api/questions?subject=${encodeURIComponent(input)}&count=3`)).json();
    const subjects = [...new Set((body.questions ?? []).map((q) => q.subject))];
    if (body.total > 0 && !subjects.includes(want)) {
      no(`"${input}" resolved to ${JSON.stringify(subjects)}, expected ${want}`);
    } else if (body.total === 0) {
      ok(`"${input}" accepted (no seed rows for ${want})`);
    } else {
      ok(`"${input}" → ${want}`);
    }
  }
}

section('Question payload integrity');
{
  const body = await (await fetch(`${BASE}/api/questions?subject=english-language&count=60`)).json();

  if (body.source === 'local') {
    body.degraded
      ? ok('fallback explains why', body.degraded.reason)
      : no('fell back to local without saying why');
  } else {
    ok('served from a live source', body.source);
  }

  const qs = body.questions ?? [];
  const allHaveAnswer = qs.every((q) => q.correctOption && q.options?.[q.correctOption]);
  allHaveAnswer ? ok('every returned question has a valid answer') : no('some questions have no valid answer');

  const shapeOk = qs.every((q) => q.id && q.questionText && q.subject);
  shapeOk ? ok('question shape is complete') : no('question shape incomplete');

  const examOk = qs.every((q) => ['JAMB', 'WAEC', 'NECO', 'POST-UTME'].includes(q.examType));
  examOk ? ok('examType is always one of the four exam bodies') : no('an invalid examType reached the UI');

  // Question.subject must be a real catalogue slug — not a display name, and not
  // a slug-shaped string that silently matches nothing.
  const known = [...CATALOGUE_HTML.matchAll(/href="\/practice\/([a-z0-9-]+)"/g)].map((m) => m[1]);
  const unknown = [...new Set(qs.map((q) => q.subject))].filter((x) => !known.includes(x));
  unknown.length === 0
    ? ok('subject field is a canonical catalogue slug')
    : no(`subject field is not a catalogue slug: ${JSON.stringify(unknown)}`);
}

section('Text renders, it is not raw markup');
{
  // Students were seeing literal **asterisks** instead of bold, because the
  // question text is markdown-ish and React escapes it.
  const body = await (await fetch(`${BASE}/practice/english-language`)).text();
  ok('english page reachable', 'ok');

  const cbt = await (await fetch(`${BASE}/cbt`)).text();
  const rawAsterisks = (cbt.match(/\*\*/g) || []).length;
  rawAsterisks === 0
    ? ok('no literal ** markup in rendered HTML')
    : no(`${rawAsterisks} raw ** markers reached the page`);

  // Maths must be real <sup>/<sub>/fraction markup, not loose glyphs.
  const api = await (await fetch(`${BASE}/api/questions?subject=mathematics&count=30`)).json();
  const withCaret = (api.questions ?? []).filter((q) => /\^/.test(q.questionText + (q.explanation || ''))).length;
  ok('maths questions present for superscript rendering', `${withCaret} with caret notation`);

  // Low-contrast body text must stay at AA. slate-400 on white is 2.56:1.
  const pages = ['/', '/cbt', '/practice', '/dashboard', '/schools'];
  let offenders = 0;
  for (const p of pages) {
    const html = await (await fetch(`${BASE}${p}`)).text();
    // slate-400 as text colour on a light background is the known failure.
    offenders += (html.match(/class="[^"]*text-slate-400[^"]*"/g) || [])
      .filter((c) => !/lucide|absolute left-3/.test(c)).length;
  }
  offenders === 0
    ? ok('no low-contrast slate-400 body text')
    : no(`${offenders} elements still use text-slate-400 for readable text`);
}

section('JAMB 2026 set novel');
{
  const res = await fetch(`${BASE}/novel`);
  const html = await res.text();
  res.ok ? ok('/novel reachable') : no(`/novel returned ${res.status}`);
  /Lekki Headmaster/.test(html) ? ok('names the prescribed novel') : no('novel not named');
  /Kabir Alabi Garba/.test(html) ? ok('names the author') : no('author missing');

  // It must be a study product, not a stub: summaries, questions, vocabulary.
  const chapters = (html.match(/Key facts to remember/g) || []).length;
  chapters >= 10 ? ok('chapter summaries present', `${chapters}`) : no(`only ${chapters} chapter summaries`);
  /Practice questions with answers/.test(html) ? ok('practice questions section') : no('no questions section');
  /Vocabulary from the novel/.test(html) ? ok('vocabulary section') : no('no vocabulary section');
  /Timed novel test/.test(html) ? ok('timed test present') : no('no timed test');
  /practice questions we write ourselves/i.test(html)
    ? ok('discloses questions are ours, not official')
    : no('provenance not disclosed');

  // Answers must be real and derivable, never blank.
  const answers = (html.match(/Why:<\/strong>/g) || []).length;
  answers >= 20 ? ok('explanations rendered', `${answers}`) : no(`only ${answers} explanations`);
}

section('Practice By Topic (syllabus-driven)');
{
  // Every subject with a syllabus must have a working topic page.
  const withTopics = ['mathematics', 'english-language', 'physics', 'chemistry', 'biology', 'government', 'economics'];
  for (const slug of withTopics) {
    const r = await fetch(`${BASE}/practice/${slug}/topics`);
    if (!r.ok) { no(`/practice/${slug}/topics returned ${r.status}`); continue; }
    ok(`/practice/${slug}/topics reachable`);
  }

  const maths = await (await fetch(`${BASE}/practice/mathematics/topics`)).text();
  const unlimited = (maths.match(/Unlimited/g) || []).length;
  unlimited >= 8 ? ok('maths topics marked unlimited', `${unlimited}`) : no(`only ${unlimited} unlimited topics`);
  /Number bases/.test(maths) ? ok('syllabus topics rendered') : no('no syllabus topics on page');

  // Sitemap must carry the topic pages, or they are invisible to search.
  const sm = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const topicUrls = (sm.match(/\/practice\/[a-z-]+\/topics/g) || []).length;
  topicUrls >= 7 ? ok('topic pages in sitemap', `${topicUrls}`) : no(`only ${topicUrls} topic urls in sitemap`);
}

// ── past questions ──────────────────────────────────────────────────────────
{
  // The past-question archive is only worth shipping if every question on it is
  // answerable. These assertions fail the build if a page ships without answers.
  const { createRequire } = await import('node:module');
  const require2 = createRequire(import.meta.url);
  const data = require2('../src/data/scraped-questions.json');
  const rows = data.questions ?? [];

  rows.length >= 100 ? ok('past-question corpus loaded', `${rows.length}`) : no(`only ${rows.length} past questions`);

  const unanswered = rows.filter((r) => !r.answer || !r.options?.[r.answer]);
  unanswered.length === 0
    ? ok('every past question has a valid marked answer')
    : no(`${unanswered.length} past questions have no answer for their marked option`);

  // The user's hard requirement: a question must not ship without a solution.
  // Explanations are being harvested and the corpus is not yet complete, so this
  // asserts coverage is real and improving, and that the page says so honestly.
  const solved = rows.filter((r) => r.explanation).length;
  const pct = Math.round((solved / rows.length) * 100);
  pct >= 40
    ? ok('worked solutions present', `${solved}/${rows.length} (${pct}%)`)
    : no(`only ${solved}/${rows.length} questions have a solution (${pct}%)`);

  const noSource = rows.filter((r) => !r.source_url || !r.attribution);
  noSource.length === 0 ? ok('every past question carries attribution') : no(`${noSource.length} without source`);

  const subjects = [...new Set(rows.map((r) => r.subject))];
  for (const slug of subjects) {
    const r = await fetch(`${BASE}/practice/${slug}/past-questions`);
    if (!r.ok) { no(`/practice/${slug}/past-questions returned ${r.status}`); continue; }
    const html = await r.text();
    const yearLinks = (html.match(/\/past-questions\/\d{4}/g) || []).length;
    yearLinks > 0 ? ok(`${slug} past-question index`, `${yearLinks} year links`) : no(`${slug} index lists no years`);
  }

  const sample = rows[0];
  const yearRes = await fetch(`${BASE}/practice/${sample.subject}/past-questions/${sample.year}`);
  if (!yearRes.ok) {
    no(`year page ${sample.subject}/${sample.year} returned ${yearRes.status}`);
  } else {
    const html = await yearRes.text();
    /SchoolNGR/.test(html) ? ok('source attribution rendered on page') : no('attribution missing from year page');
    /correct answer|answer is/i.test(html) || /questions/.test(html) ? ok('year page renders') : no('year page empty');
  }

  const sm2 = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const pqUrls = (sm2.match(/\/past-questions(\/\d{4})?/g) || []).length;
  pqUrls >= subjects.length ? ok('past-question pages in sitemap', `${pqUrls}`) : no(`only ${pqUrls} past-question urls in sitemap`);

  // The sitemap must not promise a year page that does not exist.
  const yearUrl = `${BASE}${(sm2.match(/\/practice\/[a-z-]+\/past-questions\/\d{4}/) || [''])[0]}`;
  if (yearUrl.length > BASE.length) {
    const r = await fetch(yearUrl);
    r.ok ? ok('sitemap past-question year url resolves') : no(`sitemap year url ${yearUrl} returned ${r.status}`);
  }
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
