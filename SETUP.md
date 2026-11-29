# AceUTME — getting real questions into the app

From **22 sample questions** to a real bank. Everything here is free to start.

---

## 1. Get a free ALOC key (2 minutes, no card)

1. Go to **https://aloc.com.ng/register**
2. Register with your email
3. **Verify your email** — unverified accounts are capped at 100 credits (verified = 1,000/month)
4. Dashboard → API Keys → copy the key (`aloc_live_...`)

Free tier includes:
- 1,000 credits/month (1 credit per 15 questions)
- JAMB, WAEC, NECO, Post-UTME
- 30 requests/minute

> £0 spent, and re-running the sync later costs nothing extra for questions you already stored.

---

## 2. Set up Supabase

In your Supabase project:

1. **SQL Editor** → paste the whole of `supabase/schema.sql` → Run
   (safe to re-run; it drops and recreates policies)
2. **Settings → API** → copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` ← **server only**

---

## 3. Add the keys

**Locally** — create `.env.local`:

```bash
cp .env.example .env.local
# then fill in the values
```

**On Vercel** — Project → Settings → Environment Variables, add all four:

| Name | Where it's used |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | canonical links, sitemap |
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser + server |
| `SUPABASE_SERVICE_ROLE_KEY` | **importer only** — never expose |
| `ALOC_API_KEY` | **server only** — never expose |

---

## 4. Pull the questions

```bash
# see what it would fetch, write nothing
npm run sync:dry

# pull all seven subjects (JAMB)
npm run sync

# just two subjects
node scripts/sync-questions.mjs --subjects=english,mathematics

# specific years
node scripts/sync-questions.mjs --exam=jamb --years=2015-2025
```

The importer is **idempotent** — it matches on `external_id`, so re-running
updates rows instead of duplicating them.

**Credit maths:** 1 credit returns up to 15 questions. 1,000 free credits/month
≈ 15,000 questions if you spend them all on L1. You will not get near that in
one sitting; start with `npm run sync:dry` to see the volume.

---

## 5. Verify

```bash
npm run build
npm start &
npm run check        # 39-point end-to-end check
```

The check verifies: every route, real 404s, no invented content, disclaimer
presence, structured data, sitemap integrity, and that the API degrades honestly
when a key is missing.

---

## What each moving part does

| File | Job |
|---|---|
| `src/lib/aloc.ts` | ALOC client, verified against the live OpenAPI spec |
| `src/lib/questions.ts` | one `Question` type for the whole app + normalisers |
| `src/app/api/questions/route.ts` | Supabase cache → ALOC live → local seed |
| `scripts/sync-questions.mjs` | importer (idempotent, rate-limit aware) |
| `supabase/schema.sql` | tables, indexes, RLS policies |
| `scripts/site-check.mjs` | 39-point verification |

---

## Why the cache matters

```
First sync      → pay credits once → questions live in Supabase forever
Student loads page → reads Supabase → costs ₦0 and 0 credits
```

You only spend a credit to **grow** the bank. Serving is free and instant.

---

## Legal position (read once)

- ALOC free tier **requires attribution** and **forbids reselling raw question data**.
  Charging students for *your app* is fine; selling the questions themselves is not.
- Commercial use starts at **₦5,000/month** (Developer tier, 15,000 credits, no attribution).
- The app already carries the non-affiliation disclaimer that every serious platform
  (CBT EXAMS, Myschool, StudyBond) carries. See `src/lib/legal.ts`.

---

## Adding a school or subject page

These are the SEO entry points — each one is a separate Google landing.

**School:** add an entry to `src/data/institutions.ts`, add the slug to
`SCHOOL_SLUGS` in `src/middleware.ts`, done. Sitemap and 404 guard update
automatically.

**Subject:** add it to `SUBJECTS` in `src/lib/questions.ts` and a blurb to
`SUBJECT_BLURB` in `src/app/practice/[subject]/page.tsx`.
