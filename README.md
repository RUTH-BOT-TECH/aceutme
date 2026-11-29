# AceUTME

Free, timed JAMB CBT practice for Nigerian students. No sign-up, no install, works on any phone.

**Live:** https://aceutme-ng.vercel.app

---

## What it is

A JAMB UTME CBT simulator plus subject and institution pages built for search — the way
candidates actually find study tools (they Google *"UNILAG cut-off mark"*, not a homepage).

- **CBT simulator** — real exam-style interface, timer, calculator, flagging, per-subject scoring
- **Classroom** — browse questions with answers revealed on demand
- **School pages** — one per institution, with an official portal link and honest cut-off guidance
- **Subject pages** — one per subject, targeting subject-level practice searches

## Stack

Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind · Supabase · ALOC Station

## Run it

```bash
npm install
cp .env.example .env.local   # add your keys
npm run dev
```

## Get real questions

The app ships with a handful of seed questions. To load a real bank:

```bash
npm run sync:dry   # preview
npm run sync       # import
```

Free ALOC key (1,000 credits/month, no card): https://aloc.com.ng/register

Full walkthrough: **[SETUP.md](SETUP.md)**

## Verify

```bash
npm run typecheck
npm run build
npm start &
npm run check      # 39-point end-to-end check
```

## Content policy

This project does not publish invented content. Specifically:

- **No fake leaderboard.** The table fills with real results or stays empty.
- **No invented admission news.** A wrong cut-off mark can cost a student a year, so news is
  published only when traceable to an official source — otherwise the page says so.
- **No fake engagement.** No seeded "student" comments.
- **Honest failure.** When the question API is unavailable, the app says why instead of
  silently showing a stub.

AceUTME is an independent platform and is not affiliated with JAMB, WAEC, NECO or any
institution. See `/legal` in the app, or `src/lib/legal.ts`.
