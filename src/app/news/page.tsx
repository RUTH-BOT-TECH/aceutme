'use client';

import { useState, useMemo } from 'react';
import { Newspaper, Search, ExternalLink } from 'lucide-react';
import { NEWS_POSTS } from '@/data/mockData';
import { NEWS_NOTE } from '@/lib/legal';
import EmptyState from '@/components/EmptyState';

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
        Admission &amp; Exam News
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Only announcements that can be traced to an official source are published here.
      </p>

      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
        <p className="text-xs leading-relaxed text-amber-900">{NEWS_NOTE}</p>
      </div>

      {/* Filter bar */}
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

      {/* News */}
      <div className="mt-6 space-y-4">
        {filteredNews.length === 0 ? (
          <EmptyState
            tone="emerald"
            icon={<Newspaper className="h-8 w-8" />}
            title="No verified news to show yet"
            body="This feed only carries announcements that can be traced to an official source — JAMB, a university portal or a press release. Nothing here is invented or guessed. When a verified update arrives, it appears here."
            action={
              <a
                href="https://www.jamb.gov.ng"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"
              >
                Check JAMB directly <ExternalLink className="h-3.5 w-3.5" />
              </a>
            }
          />
        ) : (
          filteredNews.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-300"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">
                  {post.category}
                </span>
                <span className="font-bold text-slate-700">{post.schoolName}</span>
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">{post.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{post.summary}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
