# AGENTS.md

Context for coding agents working on this repository. Read this first, then [agent-docs/plan.md](agent-docs/plan.md).

## What this project is

**FOCA Exam Prep** is a full-stack study tracker for the Business Informatics BSc final exam at the University of Debrecen. The exam is on **January 7, 2027**. The 22 exam topics are listed in [topics.md](topics.md). Topics 1–12 are *Informatics and Natural Science* and topics 13–22 are *Human and Economic Knowledge*.

For each topic, the app lets a student:
1. **Learn**: read a well-organized lesson with many worked examples.
2. **Practise**: take a quiz drawn from a question bank.
3. **Reflect**: write notes under *What I learnt*, *Notes for future* and *My mistakes*.
4. **Review**: retake quizzes on a spaced-repetition schedule.

It also tracks study time and progress toward the exam date.

## Where things stand

The project is being built milestone by milestone. **[agent-docs/plan.md](agent-docs/plan.md) is the source of truth.** It holds the full spec, the data model and a checklist of milestones M0–M14.

- Start at the **first unchecked** task or milestone in the plan.
- Check a task (`[x]`) only once it actually works. Check a milestone only after all its tasks are done and its "Done when" check passes.
- Don't skip ahead. The one exception: content milestones M9–M12 may run in parallel with M4–M8 once M3 is done.
- If you change a decision recorded in the plan, update the plan in the same change.

## Tech stack

- **Next.js 15**: App Router, Server Components and Server Actions, TypeScript in strict mode
- **PostgreSQL 16** through **Prisma**: Docker locally (`docker-compose.yml`), Railway managed Postgres in production. Don't use SQLite: Railway's container disk is wiped on every deploy.
- **Auth.js v5**: credentials provider (email + password, hashed with bcrypt via `bcryptjs`), sessions stored in the `Session` table (opaque cookie token; see `auth.ts` and the M2 notes in the plan); **zod** for input validation
- **Tailwind CSS + shadcn/ui**, using the cream theme below
- **Lesson rendering**: `react-markdown` + `remark-gfm`, `remark-math` + `rehype-katex`, Mermaid, Shiki
- **Recharts** for stats, **Vitest** for unit tests
- **Deployment**: Railway

## Commands

These commands are defined in milestones M0, M1 and M2. If one doesn't exist yet, its milestone isn't done.

```bash
npm run db:up          # start local Postgres (docker compose)
npx prisma migrate dev # create/apply migrations locally
npm run db:seed        # load topics, lessons and quizzes into the DB (idempotent)
npm run user:create -- --email a@b.c --name "Name" [--admin]   # create an account
npm run dev            # dev server
npm run test           # Vitest
npm run lint
npm run build
npm run start:prod     # production start (Railway): env check, migrate deploy, seed, next start on $PORT
```

Copy `.env.example` to `.env` for local development. It needs `DATABASE_URL` and `AUTH_SECRET`.

## Project layout

```
app/login                     public login page (the only public page)
app/(app)/...                 protected pages: dashboard, topics, reviews, stats, account
app/(app)/guide               the user guide (students only; admins get a 404), rendered from content/guide.md
app/(app)/admin/users         admin-only user management
app/actions/*.ts              server actions
app/api/health/route.ts       health check for Railway
auth.ts, middleware.ts        Auth.js config and route protection
lib/auth-guard.ts             requireUser() / requireAdmin() / requireStudent() (admins get a 404)
lib/scheduler.ts              spaced-review logic (pure, unit-tested)
lib/progress.ts               "learnt" rule and timer maths (pure, unit-tested)
lib/quiz.ts                   question sampling and grading (pure, unit-tested)
lib/quiz-store.ts             quiz sessions and attempts in the DB (answers locked in server-side)
lib/learnt-store.ts           the "Learnt" check: sets LEARNT, stops the timer, creates the first review
lib/review-store.ts           open reviews, completing a review (next stage or MASTERED), the review queue
lib/stats.ts                  dashboard / stats maths: daily time, streak, pace, suggestions (pure, unit-tested)
lib/stats-queries.ts          dashboard, /stats and admin progress loaders
lib/now.ts, lib/dev-clock.ts  getNow(): the app's "now", with the dev-only override (cookie offset)
lib/health.ts                 the /api/health check (DB ping with a timeout; pure, unit-tested)
lib/production-env.ts         production env rules and the secure-cookie choice (pure, unit-tested)
lib/notes.ts                  note fields, validation and the "My mistakes" draft (pure, unit-tested)
components/ui, components/lesson, components/quiz, components/notes, components/dashboard, components/stats, components/guide
content/lessons/NN-slug.md    lesson content (sections are split on "## " headings)
content/quizzes/NN-slug.json  quiz question banks
content/topics.json           topic slugs, short titles, time estimates (NN-slug uses these slugs)
content/guide.md              the student user guide (not seeded; read from disk by lib/guide-file.ts, parsed by lib/guide.ts)
lib/content.ts                lesson splitting, topics.md parsing, quiz-bank validation (pure, unit-tested)
lib/db.ts                     Prisma client singleton
prisma/schema.prisma, prisma/seed.ts, prisma/migrations, prisma.config.ts
scripts/create-user.ts
scripts/start-production.sh   Railway start command (`npm run start:prod`); scripts/check-production-env.ts
railway.json, .nvmrc          Railway build/deploy config (health check /api/health); Node 24 pin
agent-docs/                   plan.md (tracker), deployment.md
```

## Domain rules (don't change these without updating the plan)

- **Topic is "Learnt"** (per user) only when *all three* are true: every lesson section has been read, the quiz has been passed, and all three note fields are non-empty.
- **Timer**: starts on "Start learning". It is stored on the server as `timerRunningSince` + `activeSeconds`, so it survives reloads. While it runs the Learn view sends a heartbeat (`timerLastSeenAt`) every minute, and a run without heartbeats stops counting after 150 seconds (see the M4 notes in the plan). It auto-pauses when the tab is hidden or after 5 minutes idle, and stops for good when the topic becomes Learnt. Review time is tracked separately.
- **Quiz**: 20 random questions from a bank of about 35 (minimum 30), pass mark ≥ 80% (16 of 20 correct). Question types are SINGLE, MULTI, TRUE_FALSE and NUMERIC (with tolerance). **Grading happens on the server only.** Correct answers never reach the client before the answer is submitted. Wrong answers are pre-filled into the "My mistakes" note.
- **Spaced review**: after a topic is Learnt, the first review is due in 3 days, then 5, then 7, after which the topic is MASTERED. A failed review comes back in 1 day at the same stage. Reviews that would fall after Jan 6, 2027 are moved to Jan 6.
- **Pace**: the target is to finish all new topics by about Dec 31, leaving the last week for reviews.

## Auth and data rules

- Every route except `/login` (and static assets) requires a session; `middleware.ts` enforces this.
- **Every server action and data query calls `requireUser()`** (or `requireAdmin()`) and filters per-user tables by `userId`. Never trust a `userId` sent by the client.
- There is no public signup. Accounts are created by an admin on `/admin/users` or with `npm run user:create`.
- Login failures show the generic message "invalid email or password". Logins are rate-limited: 5 failures per email or IP within 15 minutes.
- Lesson content is shared by everyone. Progress (`SectionRead`, `TopicProgress`, `QuizAttempt`, `Note`, `Review`) is per user.
- The seed script must be safe to re-run: it upserts by slug and never touches users or progress.
- Never commit `.env` files or secrets.

## Content guidelines (milestones M9–M12)

Lessons are the most important part of the app. Each lesson in `content/lessons/NN-slug.md` follows this template:

1. **Overview and key terms**
2. **Concept sections** (`## ` headings), each with a definition, intuition, **at least one worked example** and common pitfalls
3. **Formula / cheat sheet**
4. **How it's asked in the exam**
5. **Summary**

- Use callouts for *Example*, *Exam tip* and *Watch out*. Use KaTeX for formulas, Mermaid for diagrams (ER diagrams, process states, org charts) and fenced code blocks for SQL and code.
- Calculation-heavy topics (4, 5, 6, 7, 13, 14, 22) need step-by-step numeric examples and NUMERIC quiz questions.
- Each quiz bank needs **at least 30 questions** (about 35 is the target), because every quiz draws 20, and every question needs an `explanation`.
- Content must be accurate. When unsure about a definition or formula, prefer the standard textbook form and say which convention is used (e.g. which form of the IRR or ratio definition).

## UI and design

The theme is warm and creamy, calm and intuitive:
- Colours: background `#FBF7EF`, cards `#FFFDF8`, ink `#3A332B`, accent terracotta `#C9714A`, success sage `#7A9A6E`, soft amber for items that are due
- Fonts: Fraunces (serif) for headings, Inter for body text
- Generous spacing, rounded cards, subtle shadows; build on shadcn/ui components
- Every list needs an empty state and a loading state (use `<Suspense>` inside the page, not a route-level `loading.tsx` under `app/(app)`; see the M2 notes in the plan). A page whose own forms call revalidating server actions loads its data without `<Suspense>` (see the M8 notes). The layout must be responsive, and the quiz must be usable from the keyboard

## Conventions

- TypeScript strict mode; avoid `any`
- Keep business logic in pure functions in `lib/` and unit-test it; keep server actions thin
- Use Server Components by default and add `"use client"` only where interactivity needs it
- Validate all server action inputs with zod
- Use the Prisma client singleton; don't create new clients per request
- Time-based logic takes a `now` argument so it can be tested; on the server, get it from `getNow()` (`lib/now.ts`), never `new Date()`, so the dev-only "now" override applies (login rate limiting and sessions keep real time)
- Before marking a milestone done, run `npm run lint`, `npm run test` and `npm run build`
