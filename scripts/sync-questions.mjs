#!/usr/bin/env node
/**
 * scripts/sync-questions.mjs
 *
 * Pulls real JAMB/WAEC/NECO past questions from ALOC Station into Supabase.
 * Idempotent: re-running updates rows (matched on external_id), never duplicates.
 *
 * Usage:
 *   node scripts/sync-questions.mjs                      # all default subjects, JAMB only
 *   node scripts/sync-questions.mjs --subjects=mathematics,english
 *   node scripts/sync-questions.mjs --exam=waec --years=2015-2025
 *   node scripts/sync-questions.mjs --dry-run            # show what it would fetch
 *
 * Required env (put in .env.local for local runs, Vercel env for deploys):
 *   ALOC_API_KEY                  aloc_live_...
 *   NEXT_PUBLIC_SUPABASE_URL      https://xxxx.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY     service_role key  ← server only, never NEXT_PUBLIC
 */

import { createClient } from '@supabase/supabase-js';

const ALOC_BASE = 'https://dev.aloc.com.ng/api/v1';

// Exact ALOC slugs. These are NOT display names — "Use of English" is
// `english-language`, CRS is `crk`. Wrong slugs is why the first integration
// returned nothing. Verify with: node scripts/refresh-catalogue.mjs
const DEFAULT_SUBJECTS = [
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

// ── args ────────────────────────────────────────────────────────────────────
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? 'true'];
  }),
);

const subjects = (args.subjects ?? DEFAULT_SUBJECTS.join(',')).split(',').map((s) => s.trim()).filter(Boolean);
// ALOC stores each exam body separately. syncing only jamb would silently
// skip the WAEC/NECO/Post-UTME banks that hold ~4,000 questions.
const examTypes = (args.exam ?? 'jamb,waec,neco,post_utme').split(',').map((e) => e.trim()).filter(Boolean);
const dryRun = args['dry-run'] === 'true';
const includePassages = args.passages === 'true';
const pagesPerSubject = Number(args.pages ?? 40);

function parseYears(spec) {
  if (!spec) return null;
  if (spec.includes('-')) {
    const [a, b] = spec.split('-').map(Number);
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }
  return spec.split(',').map(Number).filter(Boolean);
}
const years = parseYears(args.years);

// ── env ─────────────────────────────────────────────────────────────────────
const ALOC_KEY = (process.env.ALOC_API_KEY ?? '').trim();
const SUPA_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? '').trim();
const SUPA_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();

if (!ALOC_KEY) fatal('ALOC_API_KEY is missing. Get one free at https://aloc.com.ng/register');
if (!dryRun && (!SUPA_URL || !SUPA_KEY)) {
  fatal(
    'Supabase is not configured.\n' +
      '  NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must both be set.\n' +
      '  Use the service_role key (Settings → API), not the anon key — the importer writes.',
  );
}

function fatal(msg) {
  console.error('\n✖ ' + msg + '\n');
  process.exit(1);
}

const supabase = dryRun ? null : createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: false } });

// ── helpers ─────────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function aloc(path, params = {}) {
  const url = new URL(ALOC_BASE + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }

  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(url, { headers: { 'X-API-Key': ALOC_KEY, Accept: 'application/json' } });

    if (res.status === 429) {
      const wait = Number(res.headers.get('Retry-After') ?? 10);
      log(`  ⏳ rate limited — waiting ${wait}s`);
      await sleep(wait * 1000);
      continue;
    }
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const b = await res.json();
        msg = b.message ?? b.error ?? msg;
      } catch { /* not json */ }
      return { ok: false, status: res.status, message: msg, data: [], pagination: null };
    }

    const body = await res.json();
    return {
      ok: true,
      data: Array.isArray(body.data) ? body.data : [],
      pagination: body.pagination ?? null,
      creditsRemaining: body.meta?.creditsRemaining,
    };
  }
  return { ok: false, status: 429, message: 'Rate limited after 5 retries', data: [], pagination: null };
}

function toRow(q, subjectSlug) {
  const opts = q.options ?? {};
  const answer = String(q.correctAnswer ?? '').toUpperCase();
  if (!['A', 'B', 'C', 'D', 'E'].includes(answer)) return null;
  if (!q.text || !opts[answer.toLowerCase()] && !opts[answer]) return null;

  return {
    external_id: String(q.id),
    exam_type: String(q.examType ?? 'jamb').toUpperCase().replace('_', '-'),
    subject: subjectSlug,
    year: Number(q.year) || null,
    question_text: String(q.text).trim(),
    option_a: opts.a ?? null,
    option_b: opts.b ?? null,
    option_c: opts.c ?? null,
    option_d: opts.d ?? null,
    option_e: opts.e ?? null,
    correct_option: answer,
    explanation: '',
    section: q.section ?? null,
    image_url: q.imageUrl ?? null,
    topic: q.metadata?.topic ?? null,
    difficulty_score: q.metadata?.difficultyScore ?? null,
    source: 'aloc',
  };
}

const log = (m) => console.log(m);

// ── main ────────────────────────────────────────────────────────────────────
log('\n┌─ AceUTME · ALOC question sync ─────────────────────────────');
log(`│ exams    : ${examTypes.join(', ')}`);
log(`│ subjects : ${subjects.join(', ')}`);
log(`│ years    : ${years ? years.join(', ') : 'all'}`);
log(`│ dry run  : ${dryRun}`);
log('└───────────────────────────────────────────────────────────\n');

let totalSaved = 0;
let totalSeen = 0;
let totalSkipped = 0;
let creditsLeft;

for (const subject of subjects) {
  log(`▶ ${subject}`);

  let page = 0;

  for (const currentExam of examTypes) {
  // If explicit years are given, loop them; otherwise page through the whole subject.
  const requests = years ? years.map((y) => ({ year: y })) : Array.from({ length: pagesPerSubject }, () => ({}));

  let cursor = null;

  for (const req of requests) {
    for (let hop = 0; hop < 12; hop++) {
      page++;
      const res = await aloc('/questions', {
        subject,
        examType: currentExam,
        year: req.year,
        cursor: cursor ?? undefined,
        limit: 15,
        ...(includePassages ? {} : { excludePassages: true }),
      });

      if (!res.ok) {
        log(`  ✖ ${res.message}`);
        cursor = null;
        break;
      }

      if (typeof res.creditsRemaining === 'number') creditsLeft = res.creditsRemaining;

      const rows = res.data.map((q) => toRow(q, subject)).filter(Boolean);
      totalSeen += res.data.length;
      totalSkipped += res.data.length - rows.length;

      if (rows.length > 0 && !dryRun) {
        // Upsert in chunks — external_id makes this idempotent.
        for (let i = 0; i < rows.length; i += 100) {
          const chunk = rows.slice(i, i + 100);
          const { error } = await supabase.from('questions').upsert(chunk, { onConflict: 'external_id' });
          if (error) {
            log(`  ✖ upsert failed: ${error.message}`);
          } else {
            totalSaved += chunk.length;
          }
        }
      } else if (dryRun) {
        totalSaved += rows.length;
      }

      if (!res.pagination?.hasMore || !res.pagination?.nextCursor) break;
      cursor = res.pagination.nextCursor;

      // Free tier is 30 req/min — stay comfortably under.
      await sleep(2100);
    }

    if (page % 10 === 0) log(`  … ${page} pages, ${totalSaved} rows saved`);
  }

  log(`  ✓ ${subject} / ${currentExam} done`);
  await sleep(2100);
  }
}

log('\n══════════════════════════════════════════════════════════');
log(`  questions seen    : ${totalSeen}`);
log(`  unrenderable skip : ${totalSkipped}`);
log(`  rows saved        : ${totalSaved}`);
if (creditsLeft !== undefined) log(`  ALOC credits left : ${creditsLeft}`);
log('══════════════════════════════════════════════════════════\n');

if (creditsLeft !== undefined && creditsLeft < 100) {
  log('⚠  Credits are low. Top up at https://aloc.com.ng/dashboard/billing\n');
}
if (dryRun) log('Dry run — nothing was written.\n');
