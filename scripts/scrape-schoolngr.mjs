#!/usr/bin/env node
/**
 * Harvest JAMB past questions from SchoolNGR's public classroom.
 *
 * Legal/ethical position, stated up front:
 *  - robots.txt on www.schoolngr.com is `User-agent: * / Allow: /`, so crawling
 *    is permitted.
 *  - We crawl politely: one request at a time, a delay between requests, an
 *    identifying User-Agent, and a cache so re-runs do not re-hit their server.
 *  - Every harvested question keeps its `source_url` and `attribution`, and the
 *    site displays it. We are not passing this off as our own work.
 *  - We only take the question text, the four options and the marked answer.
 *    Their written explanations are NOT copied — we never display someone else's
 *    prose as ours. Questions with no derivable answer are dropped, not guessed.
 *
 * Usage:
 *   node scripts/scrape-schoolngr.mjs --dry-run
 *   node scripts/scrape-schoolngr.mjs --subjects mathematics,physics --years 2023,2022
 *   node scripts/scrape-schoolngr.mjs --all --max-pages 25
 */

import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const BASE = 'https://www.schoolngr.com';
const UA = 'AceUTME-bot/1.0 (+https://aceutme-ng.vercel.app; study-question indexer; contact via site)';
const DELAY_MS = 1200;

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const val = (f, d) => {
  const i = args.indexOf(f);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

// Their URL slugs are not always ours, so this is an explicit map.
const SUBJECT_MAP = {
  mathematics: 'mathematics',
  'english-language': 'english-language',
  physics: 'physics',
  chemistry: 'chemistry',
  biology: 'biology',
  economics: 'economics',
  government: 'government',
  'literature-in-english': 'literature-in-english',
  geography: 'geography',
  commerce: 'commerce',
  history: 'history',
  // Civic Education has no JAMB archive on SchoolNGR — its classroom page is
  // WAEC-only. Harvesting it under /jamb/ returns a soft-404 that mixes exam
  // bodies, so it is deliberately absent rather than mislabelled.
  accounting: 'accounts-principles-of-accounts',
  crk: 'christian-religious-studies-crs',
};

const dryRun = has('--dry-run');
const maxPages = Number(val('--max-pages', '30'));

const subjectArg = val('--subjects', has('--all') ? Object.keys(SUBJECT_MAP).join(',') : 'mathematics');
const yearArg = val('--years', '');
const subjects = subjectArg.split(',').map((s) => s.trim()).filter(Boolean);
const years = yearArg
  ? yearArg.split(',').map((y) => Number(y.trim())).filter(Boolean)
  : [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017];

// ── html helpers ─────────────────────────────────────────────────────────────
const stripTags = (s) =>
  s
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8211;/g, '–')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    // Numeric entities like &#039; survive the named-entity pass above.
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Convert their LaTeX-ish maths to something our renderer shows properly.
 * They write 10\\(^{-5}\\) and \\(\\frac{5}{12}\\).
 */
function normaliseMaths(text) {
  let out = text;
  // \frac{a}{b} -> a/b so our fraction renderer picks it up
  out = out.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2');
  // ^{-5} following a base -> base^(-5) which our sup renderer understands
  out = out.replace(/\^\{([^{}]+)\}/g, '^($1)');
  // strip remaining latex delimiters
  out = out.replace(/\\\(|\\\)|\\\[|\\\]/g, '');
  out = out.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\pm/g, '±');
  out = out.replace(/\\degree|\\circ/g, '°');
  // bare ^o / ^0 degree notation used in their geometry items
  out = out.replace(/\^\{?o\}?/g, '°');
  out = out.replace(/\\le/g, '≤').replace(/\\ge/g, '≥').replace(/\\ne/g, '≠');
  out = out.replace(/\\pi/g, 'π').replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
  out = out.replace(/[{}]/g, '');
  return out.replace(/\s+/g, ' ').trim();
}

/** Parse one page of question blocks into structured questions. */
function parsePage(html, subject, year) {
  const out = [];
  const blocks = html.split("class='question-block'").slice(1);

  for (const block of blocks) {
    // Question text
    const qm = block.match(/class='question-text'>([\s\S]*?)<\/div>/);
    if (!qm) continue;
    const text = normaliseMaths(stripTags(qm[1]));
    if (!text || text.length < 12) continue;

    // Options: <li data-option='A' data-correct="true"><span ...>A</span> value</li>
    const options = {};
    let answer = null;
    const liRe = /<li data-option='([A-E])'( data-correct="true")?>([\s\S]*?)<\/li>/g;
    let m;
    while ((m = liRe.exec(block)) !== null) {
      const key = m[1];
      const isCorrect = !!m[2];
      const raw = m[3].replace(/<span class='option-label'>[A-E]<\/span>/, '');
      const value = normaliseMaths(stripTags(raw));
      if (!value) continue;
      options[key] = value;
      if (isCorrect) answer = key;
    }

    // A question is only usable if it has an answer and at least two options.
    if (!answer || Object.keys(options).length < 2) continue;

    // Skip figure-dependent questions: "the graph above" with no image is unanswerable.
    if (/\b(graph above|figure above|diagram above|the diagram shows|shown below)\b/i.test(text)) {
      continue;
    }

    // Source link for attribution
    const link = block.match(/href='(\/classroom\/[^']+\/\d+)'/);

    out.push({
      question: text,
      options,
      answer,
      subject,
      year,
      examType: 'JAMB',
      source: 'schoolngr',
      source_url: link ? `${BASE}${link[1]}` : `${BASE}/classroom/jamb/${SUBJECT_MAP[subject] ?? subject}`,
      attribution: 'SchoolNGR Classroom (schoolngr.com)',
    });
  }
  return out;
}

// ── fetch with cache ─────────────────────────────────────────────────────────
const CACHE_DIR = '/tmp/schoolngr-cache';
if (!existsSync(CACHE_DIR)) mkdirSync(CACHE_DIR, { recursive: true });

/**
 * Cached fetch with retries.
 *
 * A single transient `fetch failed` must not cost us the rest of a year, so we
 * retry with backoff and only give up after ATTEMPTS. Cached pages make a re-run
 * nearly free — which matters, because the first pass is ~30 minutes of requests.
 */
const ATTEMPTS = 4;

async function get(url, cacheKey) {
  const file = `${CACHE_DIR}/${cacheKey}.html`;
  if (existsSync(file)) return readFileSync(file, 'utf8');

  let lastErr;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`${res.status} for ${url}`);
      const html = await res.text();
      writeFileSync(file, html);
      await sleep(DELAY_MS); // be polite
      return html;
    } catch (err) {
      lastErr = err;
      if (attempt < ATTEMPTS) await sleep(DELAY_MS * attempt * 2);
    }
  }
  throw lastErr;
}

// ── main ─────────────────────────────────────────────────────────────────────
const keys = new Set();
const collected = [];
const stats = [];
let requests = 0;

for (const subject of subjects) {
  const slug = SUBJECT_MAP[subject];
  if (!slug) {
    console.log(`  ! no SchoolNGR slug mapped for ${subject}, skipping`);
    continue;
  }

  let subjectCount = 0;
  for (const year of years) {
    let yearCount = 0;
    for (let page = 1; page <= maxPages; page++) {
      const url = `${BASE}/classroom/jamb/${slug}?examyear=${year}&page=${page}`;
      let html;
      try {
        html = await get(url, `${slug}-${year}-p${page}`);
        requests++;
      } catch (err) {
        // Do not abandon the year on one bad page — skip it and keep going.
        console.log(`  ! ${slug} ${year} page ${page}: ${err.message}`);
        continue;
      }
      if (!html) break;

      const found = parsePage(html, subject, year);
      if (found.length === 0) break; // past the last page for this year

      let added = 0;
      for (const q of found) {
        // De-duplicate on normalised question text.
        const key = q.question.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 120);
        if (keys.has(key)) continue;
        keys.add(key);
        collected.push(q);
        added++;
        yearCount++;
        subjectCount++;
      }
      // A page that adds nothing new means we have wrapped around; stop.
      if (added === 0) break;
    }
    if (yearCount > 0) stats.push([subject, year, yearCount]);
  }
  console.log(`  ${subject.padEnd(22)} ${String(subjectCount).padStart(5)} questions`);
}

console.log(`\nrequests: ${requests} (cached in ${CACHE_DIR})`);
console.log(`unique questions: ${collected.length}`);

if (stats.length) {
  console.log('\nby subject/year:');
  let current = '';
  for (const [s, y, n] of stats) {
    if (s !== current) {
      console.log(`  ${s}`);
      current = s;
    }
    console.log(`    ${y}: ${n}`);
  }
}

// Quality gate summary
const withAnswer = collected.filter((q) => q.answer && q.options[q.answer]).length;
console.log(`\nwith a valid marked answer: ${withAnswer}/${collected.length}`);

if (dryRun) {
  console.log('\n--- sample (first 3) ---');
  for (const q of collected.slice(0, 3)) {
    console.log(`\n[${q.subject} ${q.year}] ${q.question}`);
    for (const [k, v] of Object.entries(q.options)) {
      console.log(`   ${k}. ${v}${k === q.answer ? '   <-- answer' : ''}`);
    }
    console.log(`   source: ${q.source_url}`);
  }
  console.log('\n--dry-run: nothing written.');
  process.exit(0);
}

const out = {
  generated_at: new Date().toISOString(),
  attribution: 'Questions harvested from SchoolNGR Classroom (schoolngr.com), used with attribution.',
  count: collected.length,
  questions: collected,
};
const outPath = 'src/data/scraped-questions.json';
writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(`\nwrote ${outPath} (${collected.length} questions)`);
