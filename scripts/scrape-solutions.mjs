/**
 * Fetch the published worked solution for each harvested question.
 *
 * WHY: the classroom listing pages give the question, the options and the marked
 * answer — but not the reasoning. The reasoning lives on each question's own page.
 * The user's requirement is that a question is never shipped with an answer and no
 * explanation, so this pass fills that gap.
 *
 * POLITE BY DESIGN: one request at a time, a delay between requests, an identifying
 * User-Agent, and an on-disk cache so a re-run costs their server nothing. The site
 * already permits crawling (`robots.txt`: `User-agent: * / Allow: /`).
 *
 * Usage:
 *   node scripts/scrape-solutions.mjs            # fill gaps, newest subjects first
 *   node scripts/scrape-solutions.mjs --limit 50 # small batch
 *   node scripts/scrape-solutions.mjs --dry-run
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const DATA = 'src/data/scraped-questions.json';
const CACHE_DIR = '/tmp/schoolngr-q-pages';
const UA = 'AceUTME-bot/1.0 (educational past-question archive; +https://aceutme-ng.vercel.app)';
const DELAY_MS = 1500;

const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const val = (f, d) => {
  const i = argv.indexOf(f);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : d;
};

const limit = Number(val('--limit', '0')) || Infinity;
const dryRun = has('--dry-run');

if (!existsSync(CACHE_DIR)) mkdirSync(CACHE_DIR, { recursive: true });

const data = JSON.parse(readFileSync(DATA, 'utf8'));
const rows = data.questions ?? [];

/**
 * Pull the explanation out of a question page.
 *
 * The markup we rely on:
 *   <div class="question-answer-content">
 *     Correct Answer: Option A
 *     Explanation: 16.54 x 10\(^{-5}\) ...   (MathJax-ish LaTeX in the source)
 *   </div>
 */
function parseExplanation(raw) {
  // The question page embeds the answer block inside an escaped JSON-ish string
  // (`\"question-explanation-content\"`), so unescape before matching or the
  // regex silently finds nothing.
  const html = raw.replace(/\\"/g, '"').replace(/\\\//g, '/');

  const m =
    html.match(/class="question-explanation-content"[^>]*>([\s\S]*?)<\/div>/i) ??
    html.match(/class="question-answer-content"[^>]*>([\s\S]*?)<\/div>/i);
  if (!m) return '';

  let text = m[1]
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&rArr;/g, '⇒')
    .replace(/&there4;/g, '∴')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&rsquo;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#\d+;/g, ' ')
    // LaTeX from the source: \(10^{-4}\) -> 10^(-4), \frac{a}{b} -> a/b
    // Keep the grouping: \frac{360}{n - 1} must read 360/(n - 1), not 360/n - 1.
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
    .replace(/\\\(/g, '')
    .replace(/\\\)/g, '')
    .replace(/\\\[/g, '')
    .replace(/\\\]/g, '')
    .replace(/\^\{([^{}]+)\}/g, '^($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\left|\\right/g, '')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();

  // Drop the "Correct Answer: Option X" prefix — we already store the answer, and
  // repeating it in the body makes the explanation read like boilerplate.
  text = text.replace(/^Correct Answer:\s*Option\s*[A-E]\s*/i, '').trim();
  text = text.replace(/^Explanation:\s*/i, '').trim();

  // Guard against the source shipping an empty shell.
  if (text.length < 12) return '';
  return text.slice(0, 1200);
}

function cacheKey(url) {
  return url.split('/').pop();
}

let done = 0;
let filled = 0;
let failed = 0;

/** Progress summary, also called when we stop early on throttling. */
function printSummary() {
  const withExp = rows.filter((r) => r.explanation).length;
  console.log(`\nfetched: ${done}`);
  console.log(`explanations now present: ${withExp}/${rows.length}`);
  console.log(`without explanation: ${rows.length - withExp}`);
}

/** Consecutive empty bodies — a signal the source is throttling us. */
let empty = 0;

async function fetchPage(url) {
  const file = `${CACHE_DIR}/${cacheKey(url)}.html`;
  if (existsSync(file)) return readFileSync(file, 'utf8');

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) return null;
      const html = await res.text();
      // The source started answering 200 with an empty body after ~3,200 requests.
      // Caching that would quietly poison the corpus, so treat a short body as a
      // failure and back off instead.
      if (html.length < 2_000) {
        empty++;
        if (empty >= 25) {
          console.log('\n!! 25 consecutive empty responses — the source looks like it is');
          console.log('   throttling us. Stopping and keeping what we have.');
          writeFileSync(DATA, JSON.stringify({ ...data, questions: rows }, null, 0));
          printSummary();
          process.exit(0);
        }
        if (attempt === 3) return null;
        await sleep(DELAY_MS * 4 * attempt);
        continue;
      }
      empty = 0;
      writeFileSync(file, html);
      await sleep(DELAY_MS);
      return html;
    } catch {
      if (attempt === 3) return null;
      await sleep(DELAY_MS * attempt * 2);
    }
  }
  return null;
}

const todo = rows.filter((r) => !r.explanation && r.source_url);
console.log(`rows: ${rows.length}  missing explanation: ${todo.length}  limit: ${limit === Infinity ? 'all' : limit}`);

if (dryRun) {
  for (const r of todo.slice(0, 3)) console.log(`\n${r.subject} ${r.year} ${r.source_url}`);
  console.log('\n--dry-run: nothing fetched or written.');
  process.exit(0);
}

let lastSave = Date.now();

for (const row of todo) {
  if (done >= limit) break;
  done++;

  const html = await fetchPage(row.source_url);
  if (!html) {
    failed++;
  } else {
    const exp = parseExplanation(html);
    if (exp) {
      row.explanation = exp;
      filled++;
    } else {
      failed++;
    }
  }

  if (done % 25 === 0) {
    console.log(`  ${done} fetched · ${filled} explained · ${failed} without · last: ${row.subject} ${row.year}`);
  }

  // Save progress often: this runs for hours and must survive a kill.
  if (Date.now() - lastSave > 60_000) {
    writeFileSync(DATA, JSON.stringify({ ...data, questions: rows }, null, 0));
    lastSave = Date.now();
  }
}

writeFileSync(DATA, JSON.stringify({ ...data, questions: rows }, null, 0));

printSummary();
