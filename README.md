# TIL 2.0 — language, culture, education

**Learn the language. Live the culture.**

A modernization of the existing TIL application, not a replacement course or a Duolingo clone. One static Next.js frontend brings Explore, an initial Education planner and Teacher Studio together with an optional Supabase cloud pilot.

**Existing public site:** https://dok1o.github.io/Kazakh-learn/

**This revision has not been deployed or merged.** Production publication is manual and owner-approved.

> Status: working local product foundation + cloud integration code. **Not a complete production school ecosystem.** Official curriculum/textbook content, full class/assignment management, fully reviewed Kazakh localization and live cloud acceptance remain outstanding. [Exact status](docs/ROADMAP.md).

## Run and verify

Node 22.22+ recommended.

```sh
npm ci
npm run dev              # 0.0.0.0:3000
npm test                 # unit, React integration, embedded PostgreSQL/RLS
npm run build            # static export -> out/
npm run test:e2e:sandbox  # real Chromium via npm, no browser CDN required
npm run preview          # static export on 0.0.0.0:3000
```

Stop `next dev` before `next build`: they share `.next`. A static `serve out` preview does not have that conflict. No environment variables are needed for local learning, school planning or lesson editing.

## What works locally

| Area | Implementation |
|---|---|
| Identity | Editorial Kazakhstan-inspired landing, original Alatau artwork, warm paper/forest tokens, dark theme, Barys used sparingly |
| Navigation | Explore / Education / Teacher Studio in one application; all destinations accessible on phones |
| Explore | Preserved 12 lessons / 94 steps / 62 vocabulary items, 3 stories, grammar and pronunciation tools; structured module route instead of a game trail |
| Lessons | Same exercise engine, Kazakh-safe answer validation, pedagogical explanations, translation hint modes and independent transliteration |
| Assessment | Stable event/session/unit IDs, first attempts, pair-level matching, exposure ungraded, skips separate, deduplication, no-data null; no public accuracy/XP/lives/streak display |
| Vocabulary | Personal collection separated from history and SRS; optional auto-add, manual course words/phrases, remove/save, provenance and difficult flag |
| Practice | Fixed session snapshot based on encountered material, recent errors and due dates; explicit recommendation reason; no random unknown-word fallback |
| Migration | v1 history retained and migrated to v2 without overwriting the original; same-tab lesson/practice reload recovery |
| Education | Grade 1–11 preference, instruction language, subject, quarter, manual textbook/topic, original four-skill self-study framework and response saving — **not an official curriculum** |
| Teacher Studio | Local draft library/editor, task ordering, accepted answers, explanation/rubric field, revision backups, JSON import/export and shared-engine preview; TXT source validation |
| Culture | Four draft language miniatures with further-reading links — **not a verified cultural encyclopedia** |
| Audio | Actual Kazakh system voices only; honest unavailable state and listening skip. No native recordings existed in this checkout; none were removed. No fake speech scores |

## Optional cloud integration

After the operator configures Supabase and reviews migrations:

- Google and email/password Auth, confirmation/recovery/session restoration, logout.
- Opt-in initial guest-history snapshot transfer and explicit restore. **Not automatic ongoing sync.**
- Server-controlled verified teacher roles; users cannot promote themselves.
- Room RPCs, actual code/QR join, board mode, Lobby/Active/Paused/Finished, server-validated first responses, real aggregate reports and numeric CSV.
- Live pilot uses **2.5-second server polling**, not WebSocket Realtime.
- AI Edge adapter with server-only provider key, quota, input/output schema validation and draft-only generation.
- Authenticated account-deletion Edge Function.

These integrations are not simulated locally. They are explicitly unavailable without configuration, and they have **not** been acceptance-tested against a real Supabase project or AI provider in this environment. PostgreSQL security contracts and Edge typechecking are verified separately.

See [setup/deployment](docs/DEPLOYMENT.md), [security boundaries](docs/SECURITY.md) and [tests](docs/TESTING.md).

## Architecture

Next.js App Router + React 19 + strict TypeScript + Tailwind 4 + Framer Motion + Lucide. Static `output: "export"` and `/Kazakh-learn` subpath remain intact. No production Next server/API routes are required.

```
src/components/              Shared shell, landing, lesson engine, legacy learning screens
src/modules/assessment/      Validated events, summaries, migration
src/modules/practice/        Stable history-based practice sessions
src/modules/auth/            Optional Supabase Auth + snapshots
src/modules/education/       School planner + culture notebook
src/modules/teacher/         Local editor + shared-player adapter + live UI
src/lib/                     Store, checking, SRS, localization
src/data/curriculum.ts       Preserved Explore materials (draft)
supabase/migrations/         Legacy baseline + additive TIL 2 migration
supabase/functions/          Shared lesson schema, generation and deletion Edge functions
tests/e2e/                   Actual browser workflows + seven widths + axe
tests/cloud/                 Opt-in three-client staging room contract (not run here)
```

## Documentation

- [Audit and migration findings](docs/AUDIT.md)
- [Architecture and design system](docs/ARCHITECTURE.md)
- [Roadmap / implemented vs missing](docs/ROADMAP.md)
- [Supabase, AI and manual Pages deployment](docs/DEPLOYMENT.md)
- [Curriculum and editorial policy](docs/CURRICULUM.md)
- [Security / minors / privacy checklist](docs/SECURITY.md)
- [Executed tests and remaining acceptance](docs/TESTING.md)

## Publication policy

Do not deploy or merge without owner review. `.github/workflows/validate.yml` only validates. The Pages workflow is manual, main-only and requires approval. Configure public Supabase build variables only after staging acceptance; server secrets must never enter the frontend or Git repository.

Before real school use: qualified linguistic/methodological review, verified official curriculum sources, independent security review, Kazakhstan legal/consent/hosting assessment, real-device Safari/Android/accessibility testing and real cloud multi-client acceptance are required. No fabricated schools, student counts, testimonials or accreditation claims are included.

## Продолжение школьного пилота

Актуальные границы и результаты: [IMPLEMENTATION_REPORT](docs/IMPLEMENTATION_REPORT.md).
Запуск: [QUICK_SETUP](docs/QUICK_SETUP.md); источники: [CURRICULUM_SOURCES](docs/CURRICULUM_SOURCES.md).
Новые классы/задания и private Realtime требуют миграций 002/003 и staging-приёмки.
Данные пилота и AI benchmark — drafts pending expert review, не сертифицированный полный курс.

### Adaptive Curriculum Engine (partial content coverage)

Modular deterministic registry/parser/mapper, dependency graph, knowledge model, adaptive practice, strict AI lesson contract, versioned cache and bounded server queue are implemented. The education workspace works without an AI connection. There are **0 published verified textbook structures**: the engine does not invent textbook contents. The catalogue still contains 91 edition/track records, not complete courses. See [CURRICULUM_ENGINE.md](docs/CURRICULUM_ENGINE.md) for algorithms, schemas, source limits, import commands and the actual acceptance matrix.

```sh
npm run engine:validate
npm run engine:schemas
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements-curriculum.txt
.venv/bin/python scripts/test-curriculum-import.py
```

No live AI run or educational-effectiveness result is claimed. New migration/Edge code has not been deployed.
