import { supabase, isSupabaseConfigured } from './supabase';
import { QUESTIONS, NEWS_POSTS, Question, NewsPost } from '@/data/mockData';

export async function fetchQuestions(): Promise<Question[]> {
  if (!isSupabaseConfigured || !supabase) return QUESTIONS;

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .order('year', { ascending: false });

  if (error || !data || data.length === 0) return QUESTIONS;

  return data.map((row) => ({
    id: row.id,
    examType: row.exam_type as 'JAMB' | 'WAEC' | 'NECO',
    subject: row.subject,
    year: row.year,
    questionText: row.question_text,
    options: {
      A: row.option_a,
      B: row.option_b,
      C: row.option_c,
      D: row.option_d,
    },
    correctOption: row.correct_option as 'A' | 'B' | 'C' | 'D',
    explanation: row.explanation,
  }));
}

export async function fetchNewsPosts(): Promise<NewsPost[]> {
  if (!isSupabaseConfigured || !supabase) return NEWS_POSTS;

  const { data, error } = await supabase
    .from('news_posts')
    .select('*')
    .order('published_at', { ascending: false });

  if (error || !data || data.length === 0) return NEWS_POSTS;

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category as NewsPost['category'],
    schoolName: row.school_name || 'AceUTME',
    date: new Date(row.published_at).toLocaleDateString('en-NG', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    commentsCount: 0,
    summary: row.summary,
  }));
}
