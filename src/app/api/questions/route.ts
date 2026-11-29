import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { QUESTIONS } from '@/data/mockData';
import {
  fetchAlocPage,
  rowToQuestion,
  subjectToSlug,
  type Question,
} from '@/lib/questions';


/**
 * GET /api/questions?subject=mathematics&year=2019&count=20&random=true
 *
 * `subject` is the ALOC slug. Display names are still accepted and normalised,
 * because passing "Use of English" to ALOC returns an empty page silently.
 *
 * Resolution order:
 *   1. Supabase cache  (free, instant, survives ALOC being down)
 *   2. ALOC live API   (costs credits — only used to fill or when cache is cold)
 *   3. Local seed      (a handful of questions so the UI is never blank)
 *
 * Every response says which source answered, and why a better one did not.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  // ALOC slug, never a display name — see src/data/subjects.ts.
  const subject = searchParams.get('subject') || 'english-language';
  const year = searchParams.get('year');
  const wantRandom = searchParams.get('random') !== 'false';
  const count = Math.min(Math.max(Number(searchParams.get('count')) || 20, 1), 60);

  const slug = subjectToSlug(subject);
  const yearNum = year && year !== 'All' ? Number(year) : undefined;

  // 1 ── Supabase cache
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('questions').select('*').eq('subject', slug);
    if (yearNum) query = query.eq('year', yearNum);

    const { data, error } = await query.limit(400);

    if (!error && data && data.length > 0) {
      const cached = data
        .map((row) => rowToQuestion(row as Record<string, unknown>))
        .filter((q): q is Question => q !== null);

      if (cached.length > 0) {
        // Shuffle server-side so two students never see the same order.
        const pool = wantRandom ? shuffle(cached) : cached;
        return NextResponse.json({
          source: 'supabase',
          total: cached.length,
          questions: pool.slice(0, count),
        });
      }
    }
  }

  // 2 ── ALOC live
  const live = await fetchAlocPage({ subject: slug, year: yearNum, limit: 15 });

  if (live.questions.length > 0) {
    const pool = wantRandom ? shuffle(live.questions) : live.questions;
    return NextResponse.json({
      source: 'aloc',
      total: live.questions.length,
      questions: pool.slice(0, count),
    });
  }

  // 3 ── Local seed, with the real reason surfaced
  const local = QUESTIONS.filter((q) => subjectToSlug(q.subject) === slug).map((q) => ({
    ...q,
    source: 'local' as const,
  }));

  return NextResponse.json(
    {
      source: 'local',
      total: local.length,
      questions: local,
      degraded: live.degraded ?? {
        reason: 'empty',
        message: 'No cached questions and ALOC returned none.',
      },
    },
    { status: 200 },
  );
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
