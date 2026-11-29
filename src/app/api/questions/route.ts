import { NextRequest, NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { QUESTIONS } from '@/data/mockData';

const SUBJECT_MAP: Record<string, string> = {
  'Use of English': 'english',
  Mathematics: 'mathematics',
  Biology: 'biology',
  Chemistry: 'chemistry',
  Physics: 'physics',
  Economics: 'economics',
  Government: 'government',
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const subject = searchParams.get('subject') || 'Use of English';
  const examType = searchParams.get('type') || 'utme';
  const year = searchParams.get('year');

  const alocToken = process.env.ALOC_ACCESS_TOKEN;
  const alocSubject = SUBJECT_MAP[subject] || subject.toLowerCase();

  // 1. Try ALOC Nigeria Past Questions API if token is configured
  if (alocToken) {
    try {
      const url = new URL('https://questions.aloc.ng/api/v2/m');
      url.searchParams.set('subject', alocSubject);
      url.searchParams.set('type', examType);
      if (year && year !== 'All') url.searchParams.set('year', year);

      const res = await fetch(url.toString(), {
        headers: {
          AccessToken: alocToken,
          Accept: 'application/json',
        },
        next: { revalidate: 3600 },
      });

      if (res.ok) {
        const json = await res.json();
        const items = Array.isArray(json.data) ? json.data : [];
        if (items.length > 0) {
          const formatted = items.map((q: Record<string, unknown>) => {
            const opts = (q.option as Record<string, string>) || {};
            return {
              id: String(q.id || Math.random()),
              examType: examType.toUpperCase(),
              subject,
              year: Number(q.examyear) || 2024,
              questionText: String(q.question || ''),
              options: {
                A: opts.a || '',
                B: opts.b || '',
                C: opts.c || '',
                D: opts.d || '',
              },
              correctOption: String(q.answer || 'A').toUpperCase(),
              explanation: String(q.solution || 'Review the core concept for this topic.'),
            };
          });
          return NextResponse.json({ source: 'aloc', questions: formatted });
        }
      }
    } catch {
      // Fall through to Supabase
    }
  }

  // 2. Fallback to Supabase database
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('questions').select('*').eq('subject', subject);
    if (year && year !== 'All') {
      query = query.eq('year', Number(year));
    }
    const { data, error } = await query.order('year', { ascending: false });
    if (!error && data && data.length > 0) {
      const formatted = data.map((row) => ({
        id: row.id,
        examType: row.exam_type,
        subject: row.subject,
        year: row.year,
        questionText: row.question_text,
        options: {
          A: row.option_a,
          B: row.option_b,
          C: row.option_c,
          D: row.option_d,
        },
        correctOption: row.correct_option,
        explanation: row.explanation,
      }));
      return NextResponse.json({ source: 'supabase', questions: formatted });
    }
  }

  // 3. Final fallback to local data
  const local = QUESTIONS.filter((q) => q.subject === subject);
  return NextResponse.json({ source: 'local', questions: local });
}
