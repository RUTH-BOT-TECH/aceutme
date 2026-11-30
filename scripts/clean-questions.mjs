/**
 * Clean the harvested corpus in place.
 *
 * WHY THIS EXISTS: the listing pages were parsed before the parser knew about
 * several source quirks, and some of what came through is unanswerable or
 * unreadable. A past question that says "the composite solid above" with no
 * picture, or that renders `&divide;` and `\frac` as literal text, is worse than
 * no question at all. This pass fixes what can be fixed and deletes what cannot.
 *
 * Rules:
 *   1. Delete figure-dependent questions — no image, no answer possible.
 *   2. Delete questions whose text is a placeholder ("$undefined", empty, etc).
 *   3. Decode stray HTML entities and LaTeX in question, options and solutions.
 *   4. Delete duplicate question texts (same question, two source pages).
 *
 * Usage: node scripts/clean-questions.mjs [--dry-run]
 */

import { readFileSync, writeFileSync } from 'node:fs';

const DATA = 'src/data/scraped-questions.json';
const dryRun = process.argv.includes('--dry-run');

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  divide: '÷', times: '×', plusmn: '±', minus: '−', le: '≤', ge: '≥',
  ne: '≠', theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ',
  micro: 'µ', deg: '°', deg2: '', rArr: '⇒', lArr: '⇐', there4: '∴',
  infin: '∞', sum: 'Σ', radic: '√', frac12: '1/2', frac14: '1/4',
  hellip: '…', rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"',
  ndash: '–', mdash: '—', sup2: '²', sup3: '³', sup1: '¹',
  pi: 'π', ordm: '°', deg: '°', brvbar: '¦', sect: '§', copy: '©',
  Icirc: 'Î', acirc: 'â', ecirc: 'ê', ocirc: 'ô', ucirc: 'û',
  agrave: 'à', eacute: 'é', egrave: 'è', ccedil: 'ç', ntilde: 'ñ',
  ouml: 'ö', auml: 'ä', uuml: 'ü', szlig: 'ß', iexcl: '¡', iquest: '¿',
  epsilon: 'ε', lambda: 'λ', mu: 'µ', rho: 'ρ', sigma: 'σ', tau: 'τ',
  omega: 'ω', Omega: 'Ω', Delta: 'Δ', Pi: 'Π', Sigma: 'Σ',
};

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    // Unknown named entities are dropped rather than shown: a stray character is a
    // small loss, a literal "&brvbar;" in a question is an unreadable question.
    .replace(/&([a-zA-Z][a-zA-Z0-9]*);/g, (m, name) => (name in ENTITIES ? ENTITIES[name] : ''));
}

/** Turn the source's escaped LaTeX into the plain notation our RichText renders. */
function fixLatex(s) {
  return (
    s
      // \\sqrt3 and \\sqrt{3}
      .replace(/\\\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\\\sqrt(\d+)/g, '√($1)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      // keep grouping: \frac{360}{n - 1} must not collapse to 360/n - 1
      .replace(/\\\\?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
      .replace(/\\\\?frac(\d)(\d)/g, '($1)/($2)')
      .replace(/\\\\\(|\\\\\)|\\\\\[|\\\\\]|\\\(|\\\)/g, '')
      .replace(/\\\\times|\\times/g, '×')
      .replace(/\\\\div|\\div/g, '÷')
      .replace(/\\\\pm|\\pm/g, '±')
      .replace(/\\\\le|\\le/g, '≤')
      .replace(/\\\\ge|\\ge/g, '≥')
      .replace(/\\\\ne|\\ne/g, '≠')
      .replace(/\\\\pi|\\pi/g, 'π')
      .replace(/\\\\circ|\\circ|\\degree/g, '°')
      // commands that lost their braces in the source: \sqrt 3, \lim_x\to2
      .replace(/\\\\sqrt\s*(\d)/g, '√$1')
      .replace(/\\sqrt\s*(\d)/g, '√$1')
      .replace(/\\\\?to\b/g, '→')
      .replace(/\\\\?int/g, '∫')
      .replace(/\\\\?lim/g, 'lim')
      .replace(/\\\\?infty/g, '∞')
      .replace(/\\\\?sum/g, 'Σ')
      .replace(/\\\\?cdot/g, '·')
      .replace(/\\\\?alpha/g, 'α')
      .replace(/\\\\?alpha/g, 'α')
      // their "a ^(-1)/_3" fraction shorthand -> "(-1)/3"
      .replace(/\^\(([^)]+)\)\/_(\d+)/g, '($1)/$2')
      .replace(/\^(\d+)\/_(\d+)/g, '$1/$2')
      .replace(/(\d)\^\{?o\}?/g, '$1°')
      // leftover braces only survive in broken latex; drop them
      .replace(/[{}]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

const isFigureDependent = (t) =>
  /\b(graph|chart|histogram|bar chart|pie chart|table|diagram|figure|sketch|picture|illustration|map|solid|cylinder|cone|prism|pyramid|triangle|circle|shape)\s+(above|below|shown)\b/i.test(
    t,
  ) ||
  /\b(above|below)\b[^.]{0,40}\b(question|diagram|figure|graph|chart|table|solid|triangle)\b/i.test(t) ||
  /^(from|in|study|use|consider)\s+the\s+(graph|diagram|figure|table)\b/i.test(t) ||
  /\bthe\s+(diagram|figure|graph|chart|table|sketch)\b/i.test(t) ||
  /^\s*(the\s+)?(composite|given|following)\s+(solid|figure|diagram|shape|graph)\b/i.test(t);

/**
 * Anything still carrying a LaTeX command has lost its braces in the source and
 * is unreadable ("y = \frac 3x - 9c4x + 5d"). Practically unanswerable -> drop.
 */
const stillLatex = (t) => /\\[a-zA-Z]{2,}/.test(t);

const isPlaceholder = (t) =>
  !t ||
  t.length < 8 ||
  /^\$?undefined\$?$/i.test(t.trim()) ||
  /^(null|n\/a|none|-+)$/i.test(t.trim()) ||
  !/[a-z]{3}/i.test(t);

const data = JSON.parse(readFileSync(DATA, 'utf8'));
const before = data.questions.length;

const removed = { figure: 0, placeholder: 0, duplicate: 0, unanswerable: 0 };
const seen = new Set();
const kept = [];

for (const r of data.questions) {
  let q = decodeEntities(String(r.question ?? ''));
  q = fixLatex(q);

  const options = {};
  for (const [k, v] of Object.entries(r.options ?? {})) {
    const cleaned = fixLatex(decodeEntities(String(v)));
    if (cleaned) options[k] = cleaned;
  }

  let explanation = r.explanation ? fixLatex(decodeEntities(String(r.explanation))) : '';
  if (/^\$?undefined\$?$/i.test(explanation) || explanation.length < 10) explanation = '';
  if (stillLatex(explanation)) explanation = '';

  if (isPlaceholder(q) || stillLatex(q)) {
    removed.placeholder++;
    continue;
  }
  if (isFigureDependent(q)) {
    removed.figure++;
    continue;
  }
  // An option still carrying LaTeX ("\frac 78" — the source lost the braces, so
  // we cannot know if that is 7/8 or 78/1) makes the question a coin flip. Drop it
  // rather than invent a fraction: a wrong option is worse than a missing one.
  if (Object.values(options).some(stillLatex)) {
    removed.placeholder++;
    continue;
  }

  // A question without its marked option surviving cleanup cannot be answered.
  if (!r.answer || !options[r.answer] || Object.keys(options).length < 2) {
    removed.unanswerable++;
    continue;
  }

  const key = q.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 110);
  if (seen.has(key)) {
    removed.duplicate++;
    continue;
  }
  seen.add(key);

  kept.push({ ...r, question: q, options, explanation });
}

console.log(`before: ${before}`);
console.log(`after:  ${kept.length}`);
console.log(`removed:`, removed);

if (dryRun) {
  console.log('\n--dry-run: nothing written.');
  process.exit(0);
}

writeFileSync(
  DATA,
  JSON.stringify({ ...data, cleaned_at: new Date().toISOString(), questions: kept }, null, 0),
);
console.log(`\nwrote ${DATA}`);
