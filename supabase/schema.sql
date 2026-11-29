-- AceUTME Supabase Database Schema
-- Run this in your Supabase SQL Editor to set up the full backend

create extension if not exists "uuid-ossp";

-- 1. Profiles (extends Supabase Auth users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  jamb_reg_no text unique,
  target_institution text,
  target_course text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Past Questions Bank
create table if not exists public.questions (
  id uuid default uuid_generate_v4() primary key,
  exam_type text not null default 'JAMB', -- JAMB, WAEC, NECO
  subject text not null,
  year integer not null,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  explanation text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. CBT Exam Attempts
create table if not exists public.cbt_attempts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  student_name text not null,
  subjects text[] not null,
  total_score integer not null, -- out of 400
  max_score integer not null default 400,
  subject_scores jsonb not null,
  time_taken_seconds integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. School & Admission News
create table if not exists public.news_posts (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  category text not null, -- 'JAMB CAPS', 'Admission List', 'Post-UTME', 'Noticeboard'
  school_name text,
  summary text not null,
  content text not null,
  published_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Question Discussions
create table if not exists public.question_comments (
  id uuid default uuid_generate_v4() primary key,
  question_id uuid references public.questions(id) on delete cascade not null,
  author_name text not null,
  comment_text text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.questions enable row level security;
alter table public.cbt_attempts enable row level security;
alter table public.news_posts enable row level security;
alter table public.question_comments enable row level security;

-- Public read policies
create policy "Public questions are viewable by everyone" on public.questions for select using (true);
create policy "Public news are viewable by everyone" on public.news_posts for select using (true);
create policy "Public comments are viewable by everyone" on public.question_comments for select using (true);
create policy "Public leaderboard attempts are viewable" on public.cbt_attempts for select using (true);

-- Insert policies
create policy "Anyone can insert cbt_attempts" on public.cbt_attempts for insert with check (true);
create policy "Anyone can post comments" on public.question_comments for insert with check (true);
