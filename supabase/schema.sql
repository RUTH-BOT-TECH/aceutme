-- AceUTME · Supabase schema
-- Paste into Supabase → SQL Editor → Run. Safe to re-run.

create extension if not exists "uuid-ossp";

-- ── 1. Profiles ────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  jamb_reg_no text unique,
  target_institution text,
  target_course text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ── 2. Question bank ───────────────────────────────────────────────────────
-- `external_id` is the ALOC question id. It makes the sync idempotent:
-- re-running the importer updates rows instead of duplicating them.
create table if not exists public.questions (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  exam_type text not null default 'JAMB',
  subject text not null,                 -- ALOC slug, e.g. 'mathematics'
  year integer,
  question_text text not null,
  option_a text,
  option_b text,
  option_c text,
  option_d text,
  option_e text,
  correct_option text not null check (correct_option in ('A','B','C','D','E')),
  explanation text not null default '',
  section text,                          -- reading passage
  image_url text,                        -- diagram
  topic text,
  difficulty_score integer,
  source text not null default 'aloc',
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists questions_subject_idx on public.questions (subject);
create index if not exists questions_subject_year_idx on public.questions (subject, year);
create index if not exists questions_external_idx on public.questions (external_id);

-- ── 3. CBT attempts ────────────────────────────────────────────────────────
create table if not exists public.cbt_attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete set null,
  display_name text not null default 'Anonymous',
  subjects text[] not null,
  total_score integer not null,
  max_score integer not null default 400,
  subject_scores jsonb not null default '{}'::jsonb,
  time_taken_seconds integer not null default 0,
  is_public boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists cbt_attempts_score_idx on public.cbt_attempts (is_public, total_score desc);

-- ── 4. News ────────────────────────────────────────────────────────────────
-- Only real, sourced announcements belong here. Empty is better than invented.
create table if not exists public.news_posts (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  category text not null,
  school_name text,
  summary text not null,
  content text not null default '',
  source_url text,
  published_at timestamptz not null default timezone('utc'::text, now())
);

-- ── 5. Question comments ───────────────────────────────────────────────────
create table if not exists public.question_comments (
  id uuid primary key default uuid_generate_v4(),
  question_id uuid references public.questions(id) on delete cascade not null,
  author_name text not null,
  comment_text text not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- ── 6. Row Level Security ──────────────────────────────────────────────────
alter table public.profiles          enable row level security;
alter table public.questions         enable row level security;
alter table public.cbt_attempts      enable row level security;
alter table public.news_posts        enable row level security;
alter table public.question_comments enable row level security;

-- Read policies (drop-then-create so this file is re-runnable)
drop policy if exists "questions readable by all"     on public.questions;
drop policy if exists "news readable by all"          on public.news_posts;
drop policy if exists "comments readable by all"      on public.question_comments;
drop policy if exists "public attempts readable"      on public.cbt_attempts;
drop policy if exists "anyone can insert attempts"    on public.cbt_attempts;
drop policy if exists "anyone can post comments"      on public.question_comments;
drop policy if exists "own profile readable"          on public.profiles;
drop policy if exists "own profile writable"          on public.profiles;

create policy "questions readable by all"  on public.questions         for select using (true);
create policy "news readable by all"       on public.news_posts        for select using (true);
create policy "comments readable by all"   on public.question_comments for select using (true);
create policy "public attempts readable"   on public.cbt_attempts      for select using (is_public = true);
create policy "anyone can insert attempts" on public.cbt_attempts      for insert with check (true);
create policy "anyone can post comments"   on public.question_comments for insert with check (true);
create policy "own profile readable"       on public.profiles          for select using (auth.uid() = id);
create policy "own profile writable"       on public.profiles          for all    using (auth.uid() = id) with check (auth.uid() = id);

-- NOTE: the ALOC sync uses the service-role key, which bypasses RLS.
-- Never expose SUPABASE_SERVICE_ROLE_KEY to the browser (no NEXT_PUBLIC_ prefix).
