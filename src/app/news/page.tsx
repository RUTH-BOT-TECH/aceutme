'use client';

import { useState, useMemo } from 'react';
import { Newspaper, Search, MessageCircle, Calendar } from 'lucide-react';
import { NEWS_POSTS } from '@/data/mockData';

const CATEGORIES = ['All', 'JAMB CAPS', 'Admission List', 'Post-UTME', 'Noticeboard'] as const;

export default function NewsPage() {
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filteredNews = useMemo(() => {
    return NEWS_POSTS.filter((post) => {
      const matchCat = category === 'All' || post.category === category;
      const matchSearch =
        !search.trim() ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.schoolName.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [category, search]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        <Newspaper className="h-7 w-7 text-emerald-700" />
        School & JAMB CAPS News
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Stay updated on 2026/2027 admission lists, Post-UTME forms, and JAMB CAPS announcements.
      </p>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                category === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search school or topic..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {/* News Cards */}
      <div className="mt-6 space-y-4">
        {filteredNews.map((post) => (
          <article
            key={post.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">
                {post.category}
              </span>
              <span className="font-bold text-slate-700">{post.schoolName}</span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Calendar className="h-3.5 w-3.5" /> {post.date}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <MessageCircle className="h-3.5 w-3.5" /> {post.commentsCount} comments
              </span>
            </div>
            <h2 className="mt-3 text-lg font-extrabold text-slate-900">{post.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{post.summary}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
