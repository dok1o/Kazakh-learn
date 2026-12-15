# Verification and acceptance

## Executed baseline

Before changes: 6 existing unit tests and `npm run build` passed.

## Local test suites

`npm test` runs unit, React/jsdom integration and PostgreSQL tests. Current coverage includes:

- Unicode normalization, accepted variants, Kazakh letter distinctions, token order and SRS advance/reset.
- Ungraded exposure/pronunciation, skipped units, first attempts vs retries, matching-pair denominator, logical/transport deduplication, null accuracy without evidence.
- v1 migration idempotence, preservation of original backup, hydration/write ordering.
- Auto-save disabled without disabling SRS/errors, duplicate event suppression through the real store.
- Preview isolation and lesson/global event-summary consistency through the rendered player.
- Practice reason/encountered distractors/single-word recall/frozen snapshot.
- Lesson schema validation, grade bounds, duplicate block IDs, TXT size/format rejection and four-skill planner structure.
- Actual migration SQL in embedded PostgreSQL (PGlite), with **simulated Supabase JWT identity**: teacher self-promotion denial, room creation rights, unrelated teacher room/class isolation, join idempotency, key non-disclosure, Lobby/Finished rejection, stale revisions, server answer evaluation, duplicate response prevention, snapshot isolation, join guessing limits and AI quota.

Embedded PostgreSQL validates SQL and policies, but does **not** certify a deployed Supabase project's default grants, Auth, PostgREST, Edge execution or multiple physical clients.

## Browser workflows

```sh
npm run build
npm run test:e2e:sandbox
```

The sandbox launcher extracts a Chromium binary and its runtime libraries from the npm-installed `@sparticuz/chromium` package. Browser binaries/runtime/output are not committed. On a regular workstation, installing the normal Playwright browsers and running `npm run test:e2e` is also supported.

Playwright covers:

- Home and preview widths **320, 375, 390, 430, 768, 1024, 1440**; document-level horizontal-overflow assertion.
- Typed Kazakh with helper keyboard, minimum 16px computed input font, reload recovery and tiles at all seven widths.
- School topic/four-skill response persistence after reload.
- Teacher draft creation, editing, adding a block, saving and library reload.
- Honest unconfigured cloud state.
- axe WCAG-tagged checks on home and the lesson exposure screen.

These are Chromium layout/interaction checks, not a claim of iOS Safari testing or proof of every WCAG 2.2 AA criterion. Real Safari keyboard zoom, screen reader behaviour, orientation and one-hand ergonomics still need device acceptance. Desktop/mobile screenshots were generated and inspected for the new landing.

## Edge functions

Typecheck without deployment:

```sh
npm exec --yes --package=deno -- deno check --config supabase/functions/deno.json \
  supabase/functions/generate-lesson/index.ts supabase/functions/delete-account/index.ts
```

Actual AI provider calls, OAuth, password recovery, server deletion and Edge runtime execution are **not** tested in this environment.

## Optional staging cloud contract (not executed here)

`tests/cloud/rooms.mjs` uses three independent authenticated Supabase clients. It creates/finishes a test room, rejects an unrelated teacher, joins a learner, checks hidden answer keys, duplicate first responses and authoritative state. Configure a **dedicated test project**; teacher and outsider accounts should both have trusted teacher roles, student should not.

Keep variables only in a private ignored `.env.cloud.local`:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `TIL_TEST_TEACHER_EMAIL`, `TIL_TEST_TEACHER_PASSWORD`
- `TIL_TEST_STUDENT_EMAIL`, `TIL_TEST_STUDENT_PASSWORD`
- `TIL_TEST_OUTSIDER_EMAIL`, `TIL_TEST_OUTSIDER_PASSWORD`

```sh
node --env-file=.env.cloud.local tests/cloud/rooms.mjs
```

No production data or real pupil accounts. This script leaves a Finished test room for audit; use test-project retention/cleanup. Missing configuration exits with code 2 and **does not count as a pass**. It is not part of the default local suite. Physical-device QR/network tests still require the checklist in DEPLOYMENT.

## Final verification record

Executed after a clean `npm ci` and the final dependency updates:

| Check | Result |
|---|---|
| `npm test` | **36/36 passed**, including 11 embedded PostgreSQL/RLS tests |
| `npx tsc --noEmit` | Passed; production build also performs TypeScript validation |
| `npm run build` | Passed, Next 15.5.29 static export |
| `npm run test:e2e:sandbox` | **19/19 passed**, includes 7 widths for both landing/preview and typing/tiles, reload and 2 axe scans |
| `BASE_PATH=/Kazakh-learn npm run build` | Passed |
| Subpath local HTTP simulation | Page + 10 asset references returned 200; no unprefixed Next assets |
| Deno Edge typechecking | Both functions passed |
| `npm audit --audit-level=high` | 0 reported vulnerabilities (including dev dependencies at verification time) |
| Real Supabase/OAuth/AI/physical-device tests | **Not run** — no configured external test project/provider |

An initial browser run could not launch due to missing shared libraries; the sandbox launcher now extracts the runtime shipped with the npm browser package. A later reload test initially overwrote its own session fixture on every navigation; the fixture was corrected to seed once, and the full 19-test suite was rerun successfully. No failed test is represented as passing.

Do not infer cloud acceptance or measured Core Web Vitals from a static build or passing unit tests. Validation CI runs tests, browser workflows and both root and Pages-subpath builds; production deployment is separate and manual.

## Продолжение 20.10.2026

Выполнено: 60/60 Vitest (18 SQL; 16 AI fixture/scenario), 27/27 Chromium E2E, root и BASE_PATH builds, TypeScript, Deno обеих функций. Добавлены пилот/7 mobile widths; contrast fail исправлен с повторным полным прогоном. SQL Realtime использует прозрачную транспортную заглушку: не WebSocket приёмка. Classes UI, настоящий Supabase/Docker/Google/own model не протестированы. Полный список — ACCEPTANCE_CHECKLIST.md.
