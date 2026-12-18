# FOCA Exam Prep — Study Tracker App (plan)

## Context
Final exam (Business Informatics BSc, University of Debrecen) on **January 7, 2027**; today is Dec 18, 2026 → **20 days** for **22 topics** ([topics.md](../topics.md)). The app should: teach each topic with well-organized, example-rich lessons; quiz to check understanding; schedule spaced reviews; track time and progress. Only authorized users can use it. Project folder is empty except `topics.md`.

Decisions made: Next.js + **PostgreSQL everywhere** (Docker locally, Railway managed Postgres in production; chosen over SQLite because Railway's container disk is wiped on every deploy); **deployed to Railway**; **multiple users, each with their own progress**; **email + password login, accounts created by an admin only (no public signup)**; lessons & quizzes written once by Claude, stored in the DB and shared by all users (no runtime AI); review schedule 3 → 5 → 7 days.

## Core rules
- **Access**: every page and server action requires a logged-in user, except `/login`. Users can't register themselves; an admin creates their accounts.
- **Topic is "Learnt"** (per user) only when all 3 steps are done: ① every lesson section read, ② quiz passed, ③ notes written (all three fields non-empty: *What I learnt*, *Notes for future*, *My mistakes*).
- **Timer**: starts on "Start learning"; stored server-side as timestamps (survives reload/close); auto-pauses when tab hidden or idle 5 min, resumes on return; manual pause available; **stops permanently when the topic becomes Learnt**. Review time tracked separately.
- **Quiz**: 20 random questions from a bank of ~35 per topic (minimum 30); pass ≥ 80% (16 of 20 correct). Explanation shown after each answer. Wrong answers are auto-prefilled into the "My mistakes" note draft.
- **Spaced review**: after Learnt → review in 3 days; pass → 5 days; pass → 7 days; then "mastered". Failed review → back in 1 day, same stage. Any review that would land after Jan 6 is pulled to Jan 6 (final review day).
- **Suggested pace**: finish all new topics by ~Dec 31 (~2/day), leaving the last week for reviews. Dashboard shows "on track / behind".

## Tech stack
Next.js 15 (App Router, Server Actions) · TypeScript · Prisma + PostgreSQL 16 (`docker-compose.yml` locally, Railway Postgres in production; native enums and `Json` columns) · **Auth.js v5 (credentials provider; sessions stored in the `Session` table via custom jwt encode/decode, see M2 notes) + bcrypt (`bcryptjs`) + zod** · Tailwind CSS + shadcn/ui · `react-markdown` + `remark-gfm` + `remark-math`/`rehype-katex` (formulas) + Mermaid (diagrams) + Shiki (code) · Recharts (stats) · Vitest (unit tests).

## Data model (`prisma/schema.prisma`)
Shared content:
- `Topic` — number, slug, title, category (INFORMATICS | ECONOMICS), summary, estimatedMinutes
- `LessonSection` — topicId, order, title, markdown
- `Question` — topicId, type (SINGLE | MULTI | TRUE_FALSE | NUMERIC), prompt, options (JSON), answer (JSON), tolerance (numeric), explanation, difficulty

Accounts:
- `User` — email (unique), name, passwordHash, role (ADMIN | STUDENT), active, createdAt, lastLoginAt
- `Session` — Auth.js session table (sessionToken, userId, expires)
- `LoginAttempt` — email, ip, success, createdAt (used for rate limiting)

Per-user progress (every one has `userId`, unique on `(userId, topicId)` / `(userId, sectionId)` where relevant):
- `SectionRead` — userId, sectionId, readAt
- `TopicProgress` — userId, topicId, status (NOT_STARTED | IN_PROGRESS | LEARNT | MASTERED), startedAt, completedAt, activeSeconds, timerRunningSince, timerLastSeenAt (heartbeat), timerPausedManually
- `QuizAttempt` — userId, topicId, kind (LEARN | REVIEW), score, total, passed, answers (JSON), durationSec, createdAt
- `QuizSession` — userId, topicId, kind, questionIds (JSON), responses (JSON), answeredCount, startedAt, completedAt, attemptId: the quiz being taken, so answers are locked in on the server (added in M5)
- `Note` — userId, topicId, learned, future, mistakes (Markdown), updatedAt
- `Review` — userId, topicId, stage (1–3), dueAt, completedAt, passed
- `StudyInterval` — userId, topicId, startedAt, seconds: one banked timer run, for the daily chart and the streak (added in M8)

## Content (the biggest part)
- Authored as files, seeded into the DB by `prisma/seed.ts` (re-runnable without wiping progress or users):
  - `content/lessons/NN-slug.md` — split into sections by `## ` headings
  - `content/quizzes/NN-slug.json` — question bank
- Each lesson has the same structure: **Overview & key terms → concept sections, each with definition, intuition, worked example(s), common pitfalls → formula/cheat sheet → "How it's asked in the exam" → summary**. Callout boxes for *Example*, *Exam tip*, *Watch out*.
- Calculation-heavy topics (4, 5, 6, 7, 13, 14, 22) get step-by-step numerical examples and NUMERIC quiz questions. Topics 1–2 get SQL and relational-algebra examples, ER and normalization walkthroughs. Topics 9–12 get diagrams and code snippets.
- Written in batches (milestones M9–M12) so you can start studying early.

## Pages / UX
Cream theme: background `#FBF7EF`, cards `#FFFDF8`, ink `#3A332B`, terracotta accent `#C9714A`, sage success `#7A9A6E`, soft amber for "due". Serif headings (Fraunces), body text in Inter, generous spacing, rounded cards, subtle shadows.
- `/login` — centred cream card: email, password, "show password", clear error messages; no signup link.
- `/` **Dashboard** — countdown to Jan 7, overall progress ring (x/22), "Today" panel (reviews due + suggested next topics), pace indicator, total study time, streak, progress by category.
- `/topics` — grid of 22 topic cards grouped by category, each with a status chip, 3-step checklist dots, time spent, next review date; filter and search.
- `/topics/[slug]` **Learn view** — sticky top bar with timer and step checklist; left sidebar with section TOC and read checkmarks; reading pane (a section is marked read when scrolled to its end, or with a "Mark read" button); tabs: **Lesson · Quiz · Notes**.
- Quiz screen: one question at a time, instant feedback and explanation, results summary, retry.
- Notes tab: three Markdown fields with autosave and preview.
- `/reviews` — review queue (due today / overdue / upcoming) that launches a review quiz.
- `/stats` — time per topic, quiz score history, daily study-time chart.
- `/account` — change password.
- `/admin/users` (ADMIN only) — list users and their overall progress; create user (email, name, temporary password); deactivate/reactivate; reset password.
- User menu in the sidebar: name, Account, Admin (if admin), Log out.

## Code layout
```
app/login                                 login page
app/(app)/(dashboard, topics, reviews, stats, account)   protected pages
app/(app)/admin/users                     admin-only pages
app/actions/*.ts                          server actions (timer, quiz, notes, progress, users), each checks the session
auth.ts, middleware.ts                    Auth.js config + route protection
lib/auth-guard.ts                         requireUser() / requireAdmin() helpers
lib/scheduler.ts                          review-interval logic (pure, tested)
lib/progress.ts                           "is learnt" evaluation, timer math (pure, tested)
lib/quiz.ts                               question sampling + grading (pure, tested)
lib/quiz-store.ts                         quiz sessions and attempts in the DB (server-only)
lib/review-store.ts                       open reviews, completing a review, the review queue (server-only)
lib/stats.ts, lib/stats-queries.ts        dashboard / stats maths (pure, tested) and their DB loaders
lib/dev-clock.ts, lib/now.ts              dev-only "now" override; getNow() for all study-rule dates
components/ui/*                           shadcn components, themed
components/lesson/*                       Markdown renderer, callouts, Mermaid, TOC
content/lessons, content/quizzes          authored material
prisma/schema.prisma, prisma/migrations, prisma/seed.ts
scripts/create-user.ts                    CLI: npm run user:create -- --email … --name … [--admin]
docker-compose.yml                        local Postgres
railway.json (or Dockerfile)              build/start config; start runs `prisma migrate deploy` then `next start`
app/api/health/route.ts                   health check (DB ping)
agent-docs/deployment.md                  Railway setup guide
```

## Milestones
**First step after approval:** create `agent-docs/` in the project root and save this plan there as `agent-docs/plan.md`. That file becomes the progress tracker.

**Rules for agents:** start at the first unchecked milestone. Check off a task (`[x]`) only once it works. Check off a milestone only after every task in it is done and its "Done when" check passes. Don't skip ahead, except that content milestones (M9–M12) may run in parallel with M4–M8 once M3 is done. Every server action and page that touches progress must use `requireUser()` and filter by `userId`.

- [x] **M0 — Project setup**
  - [x] Create `agent-docs/plan.md` (this file)
  - [x] Scaffold Next.js 15 + TypeScript, ESLint, Vitest; `git init` and add `.gitignore` (excluding `.env*` but not `.env.example`)
  - [x] `docker-compose.yml` with Postgres 16 and a named volume; `npm run db:up` script
  - [x] Install Tailwind and shadcn/ui; apply the cream theme tokens and fonts (Fraunces, Inter)
  - [x] App shell: sidebar navigation (Dashboard, Topics, Reviews, Stats) and a layout with the exam countdown in the header
  - *Done when:* `npm run dev` shows the themed, empty shell, and `npm run build` passes
  - Notes: the Docker Postgres is published on host port **5433** (override with `DB_PORT`) so it never clashes with a locally installed Postgres on 5432; user/password/db are `foca`/`foca`/`foca_exam`, so M1's `.env.example` should use `postgresql://foca:foca@localhost:5433/foca_exam`. The countdown (`lib/exam.ts`) counts calendar days in the Europe/Budapest time zone and takes `now`. `npm run build` uses webpack (`next build`); Turbopack is used for `npm run dev` only.

- [x] **M1 — Database and seed pipeline**
  - [x] Prisma schema (provider `postgresql`) with all models (see Data model), including users, sessions and `userId` on all progress tables; first migration created with `prisma migrate dev`
  - [x] `prisma/seed.ts`: parse `content/lessons/*.md` into sections and `content/quizzes/*.json` into questions; upsert by slug without touching users or progress
  - [x] Seed all 22 topics (title, category, summary) from topics.md, using a placeholder lesson where content isn't written yet
  - [x] `.env.example` with `DATABASE_URL` and `AUTH_SECRET`
  - [x] `npm run db:seed` script (wraps `prisma db seed`)
  - *Done when:* with Docker Postgres running, `npm run db:seed` runs twice without errors, and the database has 22 topics
  - Notes:
    - **Prisma 6.19** (pinned `^6`; npm's `latest` tag points at an 8.0 RC). CLI config lives in `prisma.config.ts`, which loads `.env` through `dotenv` and sets the seed command (`tsx prisma/seed.ts`). `postinstall` runs `prisma generate`. Client singleton: `lib/db.ts`.
    - **Topic metadata**: number, category and summary (the official exam question text) are parsed from `topics.md`; slug, short title and `estimatedMinutes` come from `content/topics.json`. Both must list topics 1–22. Content files are named `NN-slug.md` / `NN-slug.json` with the slug from that manifest; a file that matches no topic fails the seed.
    - **Stable keys so progress survives re-seeding**: `LessonSection` has a `slug` (from its `## ` heading, unique per topic) and `Question` has a `key` (the `id` in the quiz JSON, unique per topic). The seed upserts by these and deletes only sections/questions that were removed from the files. Renaming a heading therefore resets that section's read state; reordering or editing the text doesn't. The placeholder section's slug is `coming-soon` and it is removed once a real lesson exists.
    - **Lesson splitting** (`lib/content.ts`): a leading `# ` title is dropped, text before the first `## ` becomes an "Introduction" section, `###` and deeper stay inside their section, and `## ` lines inside fenced code blocks don't split.
    - **Quiz JSON format**: `{ "topic": N, "questions": [{ "id", "type", "prompt", "options"?, "answer", "tolerance"?, "explanation", "difficulty"? }] }`. `answer` is an option index (SINGLE), an array of indexes (MULTI), a boolean (TRUE_FALSE) or a number (NUMERIC, with `tolerance`, default 0). `difficulty` is 1–3 (default 2). Validated with zod; a bank under 30 questions only prints a warning so partial content can be seeded.
    - `User` also has `emailVerified` and `image` (unused) because the Auth.js Prisma adapter expects them; M2 may add the adapter's `Account`/`VerificationToken` tables if the adapter needs them.

- [x] **M2 — Authentication and user management**
  - [x] Auth.js v5: credentials provider (email + bcrypt password check, inactive users rejected), database sessions (30-day expiry), `lastLoginAt` updated on login
  - [x] `middleware.ts` redirects every route except `/login` and static assets to `/login`; `requireUser()` and `requireAdmin()` helpers used in all server actions
  - [x] `/login` page in the cream style, with zod validation and a generic "invalid email or password" error; logout from the user menu
  - [x] Rate limiting: 5 failed attempts per email/IP in 15 minutes → locked out for 15 minutes (`LoginAttempt` table)
  - [x] `scripts/create-user.ts` (`npm run user:create`) to make the first admin from the terminal
  - [x] `/admin/users`: create user, deactivate/reactivate, reset password; non-admins get 404
  - [x] `/account`: change own password (current password required)
  - [x] Unit tests: password hashing/verification, rate-limit logic, role guards
  - *Done when:* signed out, every page redirects to `/login`; the CLI-created admin can log in and create a student; the student can log in but can't open `/admin`; a deactivated user can't log in; tests pass
  - Notes:
    - **Sessions without the Prisma adapter.** Auth.js v5 refuses the `database` session strategy when credentials is the only provider (`UnsupportedStrategy`). `auth.ts` therefore uses the `jwt` strategy with a custom `jwt.encode`/`jwt.decode`: the cookie holds an opaque random token (not a JWT), and `lib/session-store.ts` keeps the session as a row in the `Session` table. Every request looks the row up and rejects expired sessions and deactivated users, so logout, deactivation and password resets end sessions at once. Expiry is 30 days, extended at most once a day. `@auth/prisma-adapter` isn't installed, and the unused `emailVerified`/`image` columns on `User` stay.
    - **Password hashing** uses `bcryptjs` (pure-JS bcrypt, cost 12, so there is no native build on Railway). New passwords must be 8 characters to 72 bytes (bcrypt's limit). Unknown emails are checked against a dummy hash so response times don't reveal which accounts exist.
    - **Rate limiting** (`lib/rate-limit.ts`, pure): locked while an email *or* an IP has ≥ 5 failures in the last 15 minutes. Only failures after that key's latest successful login count. Attempts during a lockout aren't checked or recorded, so the lockout ends exactly 15 minutes after the 5th failure. The IP is the first `x-forwarded-for` entry. Unknown email, wrong password and deactivated account all give "Invalid email or password."; a lockout says "Too many failed attempts. Try again in N minutes."
    - **Route protection**: `middleware.ts` runs on the Edge runtime (no Prisma), so it only checks that a session cookie exists. It redirects to `/login?callbackUrl=…`, or answers 401 for `/api/*`; `/login` and `/api/auth/*` are public. The real check is `requireUser()` in `app/(app)/layout.tsx`, `requireAdmin()` in `app/(app)/admin/layout.tsx` (404 for non-admins), and the same helpers at the top of every server action. M13's `/api/health` must be added to `isPublicPath` in `lib/session-cookie.ts`.
    - **`npm run user:create -- --email … --name … [--admin] [--password …]`**: without `--password` it uses `USER_PASSWORD` or generates and prints a temporary password. Admins can't deactivate themselves. Resetting a user's password signs them out everywhere; changing your own password signs out your other devices.
    - **`next start` locally** needs `AUTH_TRUST_HOST=true` (Auth.js only trusts the host automatically in development); M13 sets it on Railway.
    - **No route-level `loading.tsx` under `app/(app)`.** With Next 15.5.31, a `loading.tsx` above a page made server actions that call `revalidatePath` intermittently never commit in production builds (about half the time; dev was fine). The response arrived but the UI stayed pending (`useActionState` never settled). Removing `app/(app)/loading.tsx` fixed it (30/30 runs). Later milestones should show loading states with `<Suspense>` inside pages, and re-test any revalidating action against `npm run build && npm run start`.
    - `next.config.ts` sets `experimental.optimizePackageImports: ["radix-ui"]`: without it a page using the `radix-ui` barrel (e.g. `Badge`) loaded every primitive (+85 kB on `/admin/users`).

- [x] **M3 — Topics list and lesson reader**
  - [x] `/topics` grid grouped by category, with status chip, step dots, search and filter (per logged-in user)
  - [x] Markdown renderer: GFM tables, KaTeX formulas, Mermaid diagrams, Shiki code highlighting, and Example / Exam tip / Watch out callouts
  - [x] Learn view `/topics/[slug]` with TOC sidebar and Lesson · Quiz · Notes tabs
  - [x] Read tracking per user: a section counts as read when scrolled to its end or marked read with a button; show read progress
  - *Done when:* a sample lesson renders tables, formulas, diagrams and callouts correctly; read state survives a reload and differs between two users
  - Notes:
    - **Callout syntax** (for M9–M12 authors): GitHub-style alert blockquotes, `> [!EXAMPLE] Optional title`, `> [!EXAM-TIP]`, `> [!WATCH-OUT]`, `> [!NOTE]` (aliases: `TIP`; `WARNING`/`CAUTION`/`PITFALL`; `INFO`). Text after the marker on the same line is the callout title. Parsed by `lib/markdown/remark-callouts.ts`. `content/samples/sample-lesson.md` shows every renderer feature. It is not seeded (the seed only reads `content/lessons/`) and the renderer test uses it.
    - **Renderer** (`components/lesson/lesson-markdown.tsx`) is an async Server Component using react-markdown's `MarkdownAsync`: remark-gfm, remark-math + rehype-katex (`throwOnError: false`; CSS imported by the Learn page), and Shiki through `@shikijs/rehype/core`. Shiki uses the JavaScript regex engine (no WASM) with a fixed language list in `lib/markdown/highlighter.ts` (sql, python, java, c, cpp, csharp, javascript, typescript, bash, json, pascal, php, html, xml, yaml). Other languages render as plain text, so add new ones there. ```` ```mermaid ```` blocks become a client `MermaidDiagram` (Mermaid is loaded lazily in the browser, uses the cream `base` theme and `securityLevel: "strict"`, and shows the source if drawing fails). Lesson typography is `@tailwindcss/typography` plus `.lesson-prose` overrides in `globals.css`. Those overrides are deliberately unlayered, because `prose` sits in the utilities layer.
    - **Read tracking**: `markSectionRead` (`app/actions/progress.ts`) upserts `SectionRead` for the session user and is idempotent. A section is auto-marked when its end is on screen *and* the user has scrolled since the page loaded, so short sections visible on load aren't marked without being looked at; the "Mark read" button always works. The UI updates optimistically and rolls back with an alert if saving fails (no automatic retry after a failure). There is no "mark unread". Reading alone doesn't start the topic; M4's "Start learning" sets IN_PROGRESS.
    - **Pure logic**: `lib/progress.ts` has `readProgress`, `notesComplete`, `topicSteps` and `elapsedSeconds` (stored seconds plus the running timer); M4/M6 extend it. `lib/topics.ts` has `buildTopicOverviews`, `filterTopics` (all query words must match title or summary; a bare number matches the topic number), `groupByCategory` and `parseLearnTab`. DB reads are in `lib/topic-queries.ts`.
    - **Learn view**: tabs are links (`?tab=quiz|notes`; anything else means the lesson). Quiz and Notes show "coming soon" empty states until M5/M6. The page checks the slug before its `<Suspense>` boundary so unknown topics return a real 404. Section anchors are `section-<slug>`.
    - ESLint now ignores unused bindings prefixed with `_` (used to drop react-markdown's `node` prop).

- [x] **M4 — Study timer**
  - [x] "Start learning" button starts the timer; status changes to IN_PROGRESS
  - [x] Server-side timestamps (`timerRunningSince`, `activeSeconds`) per user; manual pause and resume
  - [x] Auto-pause when the tab is hidden or after 5 minutes idle, and resume on return; pause the running timer on logout
  - [x] Unit tests for timer maths in `lib/progress.ts`
  - *Done when:* time keeps counting correctly across reloads and pauses, and tests pass
  - Notes:
    - **Two new `TopicProgress` columns** (migration `timer_heartbeat`): `timerLastSeenAt` and `timerPausedManually`. While the timer runs, the open Learn view sends a heartbeat every 60 s (`HEARTBEAT_SECONDS`). A run only counts up to `timerLastSeenAt + 150 s` (`TIMER_STALE_AFTER_SECONDS`), so a tab closed without pausing, a browser crash or a sleeping laptop adds at most 2.5 minutes. The next resume/heartbeat banks a stale run up to that cutoff and starts a new run from now. `elapsedSeconds` applies the same cutoff everywhere (topic cards too); without a `timerLastSeenAt` the run start counts as the last heartbeat.
    - **State machine** (pure, `lib/progress.ts`): `startLearning` (NOT_STARTED → IN_PROGRESS + run; on IN_PROGRESS it is a manual resume), `resumeTimer({manual})`, `pauseTimer({manual, idleSeconds})`, `heartbeatTimer`. Each takes `now`. All of them leave LEARNT/MASTERED unchanged, and only `startLearning` acts on NOT_STARTED. M6 must bank the current run and clear `timerRunningSince` when it sets LEARNT (the timer then stays stopped because no transition touches LEARNT).
    - **Manual vs automatic**: Pause/Resume buttons are manual. A manual pause sets `timerPausedManually`, and then nothing resumes the timer automatically, on any device, until the user presses Resume. Automatic pauses (tab hidden, idle, leaving the page, logout) don't set it, so the Learn view resumes on return: page opened, tab visible again, or any pointer/key/wheel/scroll/touch activity.
    - **Idle**: after `IDLE_TIMEOUT_SECONDS` (300) without activity the client pauses with `idleSeconds` = time since the last activity, and those seconds aren't counted. The server ignores `idleSeconds` below 300, so a client can only discount real idle stretches. The cap means a laptop that sleeps with the page open and wakes later is handled the same way.
    - **Server side**: actions in `app/actions/timer.ts` (`startLearning`, `pauseTimer`, `resumeTimer`, `timerHeartbeat`) are thin: `requireUser()` + zod + `updateTimer` (`lib/timer-store.ts`). That function reads the row, applies the pure transition and writes it with a compare-and-set `updateMany` on all timer fields (3 attempts, then `TimerConflictError` → an `{ ok: false }` result). Concurrent pauses/heartbeats therefore never bank a run twice. No row is created until "Start learning". The actions return a `TimerSnapshot` (epoch ms + `serverNow`, which the client uses to correct clock skew). No `revalidatePath`: the top bar's status chip reads the timer's status on the client.
    - **Client**: `components/lesson/use-study-timer.ts` applies the same pure transition optimistically, then sends actions one at a time through a promise queue (keeps order under Strict Mode's double effects and on unmount), and adopts the server's snapshot. Failures show an alert in the top bar. `StudyTimerControls` (`study-timer.tsx`) shows "Start learning", then the clock with Pause/Resume and "Paused · tab hidden / idle". LEARNT/MASTERED show the total only. The Learn view loads the snapshot in `getLearnView(userId, slug, now)`.
    - **Logout** (`app/actions/auth.ts`) calls `pauseAllTimers(user.id, now)` before signing out, as an automatic pause. A failure there is logged and doesn't block the logout.
    - Only one Learn view per topic is expected. Timers of different topics aren't mutually exclusive.
    - Verified against `npm run build && next start` with real Postgres: actions without a session redirect to `/login`; resume → heartbeat → pause banks the elapsed seconds; a stale run is capped at its cutoff; concurrent pauses bank once; logout pauses the running timer and the page then redirects to `/login`.

- [x] **M5 — Quiz engine**
  - [x] `lib/quiz.ts`: draw 20 random questions (or the whole bank if it has fewer); grade SINGLE, MULTI, TRUE_FALSE and NUMERIC (with tolerance) on the server only (answers are never sent to the client before submission); unit tests
  - [x] Quiz screen: one question at a time, instant feedback with explanation, results summary, retry
  - [x] Save each `QuizAttempt` for the user; pass mark 80%
  - *Done when:* you can complete a quiz, the attempt is saved, and tests pass
  - Notes:
    - **Server-held quiz sessions** (new `QuizSession` table, migration `quiz_session`). Instant feedback means each answer is checked as it is given, so the server has to remember the draw and the answers; otherwise a client could check an answer, see the explanation and then submit a different one. A session stores the drawn `questionIds` (in the order shown) and one `responses` entry per answered question (`{ questionId, answer, correct, answeredAt }`). Questions are answered in order. The **first answer to a question is locked in**: answering it again returns the stored feedback. Writes use a compare-and-set on `answeredCount` (3 attempts, like the timer), so concurrent answers are recorded once.
    - **Flow** (`lib/quiz-store.ts`, actions in `app/actions/quiz.ts`): `startQuiz({ topicId })` draws the questions, deletes the user's unfinished session of the same kind and returns a `QuizSessionView` with `PublicQuestion`s (type, prompt, options, difficulty; never the answer, tolerance or explanation). `submitQuizAnswer({ sessionId, position, answer })` grades on the server and returns a `QuizFeedback` (the answer given, correct or not, correct answer, tolerance, explanation). The **last answer completes the session and creates the `QuizAttempt` in one transaction** (`attemptId` links them) and also returns the score. There is no separate "submit quiz" step. A quiz left unfinished resumes on reload at its first unanswered question. "Start"/"Retry" always draws a new set. A session whose questions were removed by a re-seed isn't resumed.
    - **Grading** (`lib/quiz.ts`, pure): `parseAnswer` checks the shape against the question type (an option index in range; a non-empty MULTI set without repeats, stored sorted; a boolean; a finite number) and rejects anything else. MULTI needs exactly the right set (no partial credit). NUMERIC accepts `|given − answer| ≤ tolerance` plus a 1e-9 relative allowance for floating-point rounding. Pass = `score × 100 ≥ total × 80` (`passMark(20)` = 16; a 7-question bank needs 6). The draw is a partial Fisher–Yates shuffle (`sampleQuestions`, with an injectable `random`).
    - **`QuizAttempt.answers`** is the `responses` array above. `durationSec` is the time from the start to each answer, with every gap capped at 5 minutes (`quizDurationSeconds`), so a quiz left open overnight doesn't count the night.
    - **UI** (`components/quiz/`): the Quiz tab shows an intro (number of questions, bank size, pass mark, last attempt), then one question at a time with a progress bar and tally, then results with the questions to review and "Retry with new questions" (plus "Write notes" after a pass). Keyboard: Tab/arrows/Space on the native radios and checkboxes, keys 1–9 pick an option, Enter checks the answer and then moves on, and focus moves to the question and then to "Next". NUMERIC input accepts a decimal comma (`12,5`) and spaces. A comma is a thousands separator only when the text also has a dot (`1,234.5`) (`parseNumberInput`). The Quiz tab shows an empty state when the bank has no questions.
    - **Quiz text for M9–M12 authors**: prompts, options and explanations are Markdown with GFM and KaTeX (`$…$`, `$$…$$`), rendered in the browser by `QuizMarkdown` (react-markdown + remark-math + rehype-katex). Callouts, Mermaid and Shiki aren't available there; inline code works.
    - **For M6**: the top bar's "Pass the quiz" step comes from the server (a passed LEARN attempt) and updates on reload; M6 makes it live. Wrong answers to copy into "My mistakes" are the `correct: false` entries of the latest attempt's `answers`; `formatAnswer` turns an answer into text. **For M7**: `startQuizSession(userId, topicId, "REVIEW", now)` and the same answer flow work for review quizzes; the actions only start LEARN quizzes so far.
    - Verified against `npm run build && next start` with real Postgres and a temporary 25-question bank, in headless Chrome: start → 20 questions; no explanation reaches the browser before its question is answered (all response bodies checked); reloading mid-quiz resumes at the same question; 15/20 is "Not passed yet" with 5 questions to review; retrying with all correct answers (keyboard only) passes; both attempts were saved with 20 answers each, and each session links to its attempt; a second user sees no attempt.

- [x] **M6 — Notes and the "Learnt" rule**
  - [x] Notes tab with three Markdown fields (What I learnt / Notes for future / My mistakes), autosave and preview
  - [x] Copy wrong quiz answers into the "My mistakes" draft
  - [x] Learnt check: all sections read, quiz passed, and all three notes non-empty → status LEARNT, timer stops for good, first review created; unit tests
  - [x] Step checklist in the Learn view's top bar updates live
  - *Done when:* finishing all three steps marks the topic Learnt, stops the timer and creates a review due in 3 days
  - Notes:
    - **Learnt check** (`lib/learnt-store.ts`, `checkTopicLearnt(userId, topicId, now)`) runs after every action that can finish a step: `markSectionRead`, the answer that passes a LEARN quiz (`submitQuizAnswer`), and `saveNotes`. It bails out early for LEARNT/MASTERED topics, then checks the steps in the DB (sections read = section count, since `SectionRead` is unique per user and section; a passed LEARN attempt; `notesComplete`). If all are done it applies the pure `completeTopic` (banks the current run up to its heartbeat cutoff, status LEARNT, `startedAt ??= now`) and, **in one transaction**, writes it with the same compare-and-set as the timer (`unchangedSince(row)` from `lib/timer-store.ts`) plus `completedAt`, and creates the stage-1 `Review`. A lost compare-and-set or a concurrent row insert re-reads, so concurrent checks create exactly one review. The actions call `checkTopicLearntSafely` (logs instead of failing an action that already succeeded); the Learn page also runs it when it loads with all steps done but no LEARNT status, so a failed check heals on the next visit. A topic never started (no "Start learning") can still become Learnt, with 0 study time. Clearing a note later doesn't undo LEARNT. No schema change.
    - **First review**: `lib/scheduler.ts` (started here, extended in M7) has `firstReviewDueAt(learntAt)` = learntAt + 3 days, and `clampToLastReviewDay`: a due date at or after midnight of Jan 7 (Debrecen time) becomes midnight starting Jan 6. Due dates keep the time of day (exactly 72 h later); M7 decides how "due today" is grouped.
    - **Notes** (`lib/notes.ts`, pure): field labels/hints, `noteFieldsSchema` (each field ≤ 20,000 characters), `sameNotes`. `saveNotes` (`app/actions/notes.ts`) upserts all three fields (last write wins), returns `notesComplete` and the Learnt result. Notes come from `getLearnView` (`data.notes`).
    - **Client state** (`components/lesson/learn-progress.tsx`): `LearnProgressProvider` wraps the Learn view (outside `ReadProgressProvider`) and holds `quizPassed` (server value OR a pass in this visit), the notes draft (`useNotesDraft`) and the latest `LearntUpdate`. Because it sits above the tabs, unsaved notes and their autosave survive switching tabs. `ReadProgressProvider` and `QuizPanel` report into it through `useOptionalLearnProgress()` (both still work without it). The "Write notes" step follows the **saved** notes, not unsaved typing. `LearnTopBar` no longer takes `quizPassed`/`notesComplete` props; it reads the provider and, on a `LearntUpdate`, calls the timer hook's new `adopt(snapshot)` and shows a "Topic learnt!" banner with the review date. Status only moves forward on the client (`isStatusBehind`), so a heartbeat reply sent before the change can't restart the clock.
    - **Autosave** (`components/notes/use-notes-draft.ts`): a save goes out 1 s after typing stops (`AUTOSAVE_DELAY_MS`), on blur, on Ctrl/Cmd+S, when the page is hidden and when the provider unmounts. One save at a time; edits made during a save are sent right after it. A failed save keeps the text, shows an alert with "Try again" and isn't retried automatically until the next edit. `beforeunload` asks for confirmation while something is unsaved. Status line: Unsaved changes / Saving… / Saved at HH:MM / Not saved.
    - **"My mistakes" draft**: `getLatestQuizMistakes(userId, topicId)` (`lib/quiz-store.ts`) takes the `correct: false` answers of the user's latest LEARN attempt (questions removed from the bank are skipped) and formats both answers with `formatAnswer` (NUMERIC answers show `± tolerance`). When the Notes tab opens and "My mistakes" is empty, it is pre-filled with them (`formatMistakes`: one list item per question with "My answer" / "Correct answer") and autosaved like typing; this happens at most once per page visit, so a cleared field isn't refilled. If the note already has text, an "Add N questions missed in your last quiz" button appends only the ones not in it yet (matched by the question's list line).
    - **Preview** uses `QuizMarkdown` (GFM + KaTeX, rendered in the browser). The Notes tab loads inside `<Suspense>` with a skeleton.
    - Verified against `npm run build && next start` with real Postgres in headless Chrome (temporary users and a temporary 5-question bank, removed afterwards): start → read → notes autosave (steps tick live) → passing the quiz last shows the banner, stops the clock and sets LEARNT; the DB has the banked time, `completedAt`, and one stage-1 review exactly 3 days later; time stops counting afterwards. A second user with a passed attempt got "My mistakes" pre-filled, and reading the last section made a never-started topic Learnt with 0 s. Neither user sees the other's notes.

- [x] **M7 — Spaced reviews**
  - [x] `lib/scheduler.ts`: 3 → 5 → 7 days, then MASTERED; a failed review returns the next day at the same stage; reviews after Jan 6 move to Jan 6; unit tests
  - [x] `/reviews` page: due today, overdue and upcoming; launch a review quiz (time tracked separately)
  - [x] Dev-only "now" override so the schedule can be tested
  - *Done when:* the full review cycle works through the "now" override, and tests pass
  - Notes:
    - **Schedule** (`lib/scheduler.ts`, pure): `nextReview(stage, passed, now)` → stage 2 five days after passing stage 1, stage 3 seven days after passing stage 2, `{ mastered: true }` after passing stage 3; a failure repeats the same stage `now + 1 day`. Every date goes through `clampToLastReviewDay` (so a review failed on Jan 6 is due again at once). Intervals count from when the review was *taken*, not from its due date, and keep the time of day. No schema change.
    - **"Due" is per calendar day in Debrecen** (`reviewBucket`, `isReviewDue`, `groupReviews`, `daysUntilDue`, `dueLabel`): a review can be taken from 00:00 of its due day, whatever time it was scheduled for, and stays due (overdue) until taken. `/reviews` groups open reviews into Overdue (hidden when empty), Due today and Upcoming, with totals (due now, upcoming, mastered, review time).
    - **One open review per user and topic**: the Learnt check creates stage 1; completing a review creates the next one in the same transaction. `lib/review-store.ts` has `findOpenReview`, `getDueReview`, `completeDueReview(tx, …)` and `getReviewQueue`.
    - **Review quiz flow**: `/reviews/[slug]` shows the quiz only while the topic's open review is due ("Not due yet" / "No review scheduled" empty states otherwise). It reuses `QuizPanel` with `kind="REVIEW"` (same 20 questions / 80 % rules, one go: no retry button; results say when the next review is due, that a failed one comes back tomorrow, or "Topic mastered!"). `startQuiz({ topicId, kind })` now takes a kind and refuses REVIEW unless `getDueReview` finds a due review. The **last answer of a review quiz completes the review inside the transaction that saves the attempt** (`answerQuizQuestion` calls `completeDueReview` with the transaction client): it compare-and-sets the review's `completedAt`/`passed`, then creates the next review or sets the topic MASTERED (only from LEARNT). `submitQuizAnswer` returns the `ReviewOutcome` as `review`. An unfinished review quiz resumes like a practice quiz, and the card says "Continue review". Practice quizzes stay available on the Learn view after Learnt and don't affect reviews.
    - **Review time** is the `durationSec` of REVIEW `QuizAttempt`s (same 5-minute gap cap as practice quizzes), separate from the learning timer's `activeSeconds`. `getReviewQueue` sums it; M8's stats can reuse that.
    - **Dev "now" override**: `lib/dev-clock.ts` (pure) + `lib/now.ts` (`getNow()`, reads the `foca-dev-now-offset` cookie, an offset in ms of at most ±60 days, so time keeps flowing). Enabled when `NODE_ENV=development`, or with `DEV_NOW_ENABLED=true` to test a production build locally (never set it on Railway). Pages and actions that apply study rules use `getNow()` instead of `new Date()`: header countdown, topics list, Learn view, timer/progress/notes/quiz actions and the logout pause. Login rate limiting and session expiry keep real time. The client timer follows the shifted clock through `serverNow`. When enabled, the header shows a "Dev clock" control (`components/app-shell/dev-clock-control.tsx`) with +1/+3/+5/+7 days and Reset, backed by the `setDevClock({ days })` action (`requireUser()`, refused when disabled). The offset is per browser, not per user. **M8 and later should use `getNow()` too.**
    - `EmptyState` takes optional `children` for actions.
    - Verified against `npm run build && next start` (with `DEV_NOW_ENABLED=true`) and real Postgres in headless Chrome, with two temporary users and a temporary 5-question bank (removed afterwards): the Learn page finished a topic → `/reviews` showed it upcoming "Due in 3 days" and its review page "Not due yet"; +3 days → due today, passed → stage 2 on 26 Dec; +5 → failed 3/5 → stage 2 again "Due tomorrow"; +1 → passed → stage 3 on 3 Jan; +7 → passed → "Topic mastered!", topic card MASTERED, countdown followed the shifted date. The DB had four reviews with exactly those dates and results, the topic MASTERED, four REVIEW attempts with their durations and unchanged learning time. Reloading mid-review resumed it. The second user saw no reviews and "No review scheduled".

- [x] **M8 — Dashboard and stats**
  - [x] Dashboard: countdown, progress ring, Today panel (reviews due and suggested next topics), on-track / behind indicator, total time, streak, progress by category
  - [x] `/stats`: time per topic, quiz score history, daily study-time chart
  - [x] Admin user list shows each user's progress (x/22 learnt, total time)
  - [x] UI polish pass: empty states, loading states, responsive layout, keyboard-friendly quiz
  - *Done when:* the dashboard shows real data after studying one topic
  - Notes:
    - **New `StudyInterval` table** (migration `study_interval`): `userId, topicId, startedAt, seconds`, one row per banked timer run. The daily chart and the streak need to know *when* time was studied, and `activeSeconds` is only a total. `bankedInterval(prev, next)` (`lib/progress.ts`, pure) is the run a transition banked (start = `prev.timerRunningSince`, seconds = the increase in `activeSeconds`). `updateTimer` writes it in a transaction with the compare-and-set only when a run is banked (heartbeats stay a single `updateMany`), and `checkTopicLearnt` writes it in its Learnt transaction. So **per (user, topic) the intervals add up to `activeSeconds`**. The migration backfills existing time as one interval per topic dated `startedAt`. `SectionRead.readAt` is now set from `getNow()` (it was the DB default) so the streak follows the dev clock.
    - **Maths** (`lib/stats.ts`, pure, tested): days are calendar days in Debrecen. `splitByDay` splits a run at local midnight (DST-aware `startOfCalendarDay`). **Daily study time** = learning intervals + the live part of a running timer + REVIEW quiz durations (counted on the day the quiz finished). Practice quizzes run inside the Learn view while the timer runs, so they aren't added again. The chart shows the last 14 days (`DAILY_CHART_DAYS`). **Streak** = consecutive days with any study activity (study time, a quiz attempt or a section read). It still counts up to yesterday until today ends. **Total time** = learning (`elapsedSeconds` of every topic) + review time.
    - **Pace** (`computePace`): a steady pace from the day the account was created (`User.createdAt` in Debrecen) to the end of `PACE_TARGET_DATE` (2026-12-31). At the start of plan day *i* of *n*, `floor(total × i / n)` topics should be learnt: fewer is "behind" (with how many). `todayGoal` = `ceil(total × (i+1) / n)` − learnt. After Dec 31 every topic is expected. "Learnt" counts LEARNT and MASTERED. The card shows topics to go and the topics per day needed.
    - **Today panel**: overdue and due-today reviews (from `getReviewQueue`, Start/Continue links), or the next upcoming review. **Suggestions** (`suggestNextTopics`): topics in progress first, then not started, in topic order, 2–3 of them (`todayGoal` clamped to 2..3).
    - **Loaders** (`lib/stats-queries.ts`): `getDashboard(userId, now)`, `getStats(userId, now)` (every query filtered by `userId`), and `getUserProgressSummaries(now)` for the admin list (learnt count and learning + review time per user, running timers included; only called after `requireAdmin()`).
    - **UI**: `components/dashboard/` (`ProgressRing` is an SVG `role="meter"`) and `components/stats/`. Charts are Recharts client components (`stats-charts.tsx`) in theme colours: stacked bars for daily and per-topic time (with a "Show as a table" fallback), and a scatter of quiz scores with the 80% line plus a table of the latest 10 attempts. Each chart has an empty state, and `/stats` shows a page empty state until there is any time or attempt. Dashboard and stats load behind `<Suspense>` with skeletons. Grids use `grid-cols-1` on mobile, because an implicit column grows with nowrap text (checked: no horizontal overflow at 390 px). The quiz shows its keyboard shortcuts (1–n choose, Enter check/next) on sm+ screens. Recharts adds about 144 kB to `/stats` only.
    - **Streaming vs. actions (extends the M2 note).** With the admin list inside `<Suspense>`, "Create user" (an action calling `revalidatePath`) never committed in a production build (0/15). The page therefore loads its data up front again (15/15 after the change). The dev clock's `router.refresh()` had the same problem on streamed pages: it already failed 2/3 on M7's `/reviews` and always on the new dashboard. The control now does a full `window.location.reload()` after setting the cookie. **Rule: a page whose own forms call revalidating actions shouldn't stream its data behind `<Suspense>`.** Read-only pages (dashboard, stats, topics, reviews) can.
    - Verified against `npm run build && next start` (with `DEV_NOW_ENABLED=true`) and real Postgres in headless Chrome, with a temporary admin and student and a temporary 5-question bank (all removed afterwards). Before studying, the dashboard showed 0/22, "On track" and topic 1 suggested, and /stats showed its empty state. After start → read → quiz 5/5 → notes, the topic was Learnt. The dashboard then showed the ring at 1/22, total and today's time, a 1-day streak, the next review on 21 Dec, Informatics 1/12, and topic 2 suggested. /stats drew three charts and listed the attempt. +3 days on the dev clock → the review was due in the Today panel and the streak was 0. The admin list showed "1/22 learnt · < 1 min studied" for the student. In the DB the student's intervals summed exactly to `activeSeconds`.

- [x] **M9 — Content batch 1 (topics 1–5)**: lessons and quiz banks (~35 questions each, minimum 30) for Databases ×3, Least squares/interpolation, Non-linear equations
  - Notes:
    - **Files**: `content/lessons/0{1..5}-*.md` (12–13 sections each) and `content/quizzes/0{1..5}-*.json` (38, 38, 41, 44 and 38 questions; ids `tN-01…`). The seed now loads 199 questions. Topics 4 and 5 have 14 and 12 NUMERIC questions.
    - **Template, as the test enforces it**: first section `Overview and key terms`; concept sections, each with at least one `> [!EXAMPLE]` and one `> [!WATCH-OUT]`; exactly one section whose title contains "cheat sheet" (third from last); `How it's asked in the exam`; `Summary` last; at least one `> [!EXAM-TIP]` in the lesson.
    - **Content test** (`content/content-quality.test.tsx`): runs for every topic in `WRITTEN_TOPICS`, so **M10–M12 add their topic numbers there**. Lesson checks: the template, no KaTeX errors in any rendered section, and every Mermaid block parses with the real `mermaid.parse`. Quiz checks: at least 30 questions with no duplicate prompts and explanations of at least 30 characters; at least 3 question types; TRUE_FALSE answers of both values; no SINGLE answer index used by more than 50 % of questions; no duplicate options; at least 6 NUMERIC questions with a tolerance for non-integer answers on the calculation topics (4, 5, 6, 7, 13, 14, 22); no KaTeX errors in prompts, options or explanations.
    - **Conventions used in the lessons**: Elmasri/Navathe terminology for topics 1–2 (3NF in Zaniolo's form, and constraint types inherent / schema-based / application-based). Outer-join and semijoin symbols (⟕ ⟖ ⟗ ⋉) are plain Unicode because KaTeX has no commands for them. Topic 3 uses PostgreSQL syntax and the Coronel & Morris DBLC. Topic 4 defines the residual as $r = b - Ax$. Topic 5 uses the bisection bound $(b-a)/2^{k+1}$ for $c_k$, Newton for systems as $J\Delta = -F$, and the row-sum norm for the contraction check. "Regular Fails" in topics.md is explained as *regula falsi*.
    - **Checked**: every NUMERIC answer and every iteration table in topics 3–5 was recomputed independently. Topic 2's SQL result tables were run against SQLite. `npm run db:seed` runs twice cleanly; test, lint and build pass.
- [ ] **M10 — Content batch 2 (topics 6–11)**: Hypothesis testing, Regression and time series, Security concepts, Cryptography, Procedural programming, OOP
- [ ] **M11 — Content batch 3 (topics 12–17)**: Operating systems, Present value and bonds, Stocks and ratios, IFRS, Product and pricing, Promotion and distribution
- [ ] **M12 — Content batch 4 (topics 18–22)**: Leadership, Organizational structure, EU, Management control, Responsibility centers
  - Every content batch must: follow the lesson template, include worked examples in every concept section, have at least 30 questions per topic (about 35 is the target) each with an explanation, re-seed cleanly, and render without errors

- [ ] **M13 — Railway deployment**
  - [ ] Production config: start command runs `prisma migrate deploy && next start`, using Railway's `PORT`; Node version pinned
  - [ ] `/api/health` endpoint (checks the DB connection) set as Railway's health check
  - [ ] Production env vars: `DATABASE_URL` (from the Railway Postgres service), `AUTH_SECRET`, `AUTH_URL`, `AUTH_TRUST_HOST=true`; secure cookies in production
  - [ ] Seeding content in production: a one-off `npm run db:seed` (via `railway run` or a deploy step), safe to re-run whenever content changes
  - [ ] Creating the first admin in production with `railway run npm run user:create -- --admin`
  - [ ] `agent-docs/deployment.md`: step-by-step Railway setup (create project, add Postgres, link the GitHub repo, set variables, first deploy, seed, create admin), plus how to back up and restore with `pg_dump`
  - *Done when:* the deployed URL redirects to `/login`, the admin can log in and create a student, the student's progress survives a redeploy, and `/api/health` returns 200

- [ ] **M14 — Final verification**: run the full end-to-end walkthrough below locally and as a smoke test on the deployed app, then `npm run build`, `npm run lint` and `npm run test` must all pass

## Verification
- `npm run test` — Vitest for scheduler (3/5/7 progression, fail → +1 day, clamp to Jan 6), learnt rules, timer math (pause/resume, idle), quiz grading (incl. numeric tolerance, multi-select), password hashing, rate limiting, role guards.
- `npx prisma db seed` → check all 22 topics, their sections and ≥ 30 questions each load.
- Auth walkthrough: signed out → redirected to `/login`; `npm run user:create -- --admin` → admin logs in → creates a student → student logs in, can't reach `/admin/users`, can't call admin actions; 6 wrong passwords → locked out; deactivated user is rejected.
- Study walkthrough (as the student, in the browser): start a topic → timer runs → read every section → pass the quiz → write notes → status becomes Learnt, timer stops, review appears 3 days later (tested by shifting a dev-only "now" override). Log in as a second user and confirm their progress is separate. Check that Markdown, formulas and Mermaid render, and take screenshots of the cream UI.
- Deployment: after a redeploy on Railway, users and progress are still there; `/api/health` returns 200; logins use secure cookies over HTTPS.
- `npm run build` and `npm run lint` pass cleanly.
