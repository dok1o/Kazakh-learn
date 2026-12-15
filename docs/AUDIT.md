# TIL 2.0 — audit and migration record

Baseline: working branch derived from `1998b11aeea2e0b81b973838e2e19475fabd2f48`.
Audit performed before implementation. Baseline verification: 6 Vitest tests and production static export passed.

## Observations → actions

| Finding | Action / remaining work |
|---|---|
| App and Screens coupled navigation, gamification, review generation and persistence | New domain modules for assessment, practice, auth, education, teacher tools; screen navigation rebuilt without a game HUD. Legacy Screens remains a further extraction opportunity. |
| `teach`/`repeat` counted as correct; matching had inconsistent denominators | Validated attempt events, ungraded exposure, per-pair units, first-attempt aggregation, null when no graded evidence, duplicate suppression. |
| Practice regenerated during SRS changes with a key based on due words | One immutable session snapshot, persisted for reload, explicit error/due/voluntary origin. Only encountered material supplies distractors. |
| Personal collection and SRS shared `vocab.saved` | `notebook` is independent from SRS and events. Automatic saving is optional. |
| v1 counters mixed self-reported and graded data | Preserve raw legacy history; never manufacture trustworthy events from old aggregates. |
| Persistent state effect could save defaults before hydrated state | Writes now wait for `ready`. Original v1 key is retained. |
| Input controls could fall below 16px; winding path consumed mobile width | 16px minimum, wrapping/min-width rules, editorial module rows, 7-width browser tests. No zoom lock. |
| `kk` audio silently fell back to `ru`/`tr` | Only actual Kazakh system voice is accepted. Listening can be skipped. No recordings or `wordAudio.ts` existed in this checkout. |
| Auth button went through onboarding, not authentication | Real Supabase client integration; explicit unconfigured state without a fake sign-in form. |
| Pages workflow auto-published branch/main pushes | Owner-approved manual deployment from main only; separate validation workflow cannot publish. No production deployment executed. |
| Only 6 unit tests, no runnable browser tests | Unit, React integration, embedded PostgreSQL/RLS and Playwright/axe tests added. Chromium/runtime supplied by npm for this restricted environment. |

## Preserved content

Measured in the current data file: **62 vocabulary entries, 12 lessons, 94 exercises, 15 pronunciation entries, 3 stories, 4 grammar topics**. Chapters 1–3 have lessons; 4–6 remain upcoming. The 15 pronunciation entries are **not** a complete 42-letter alphabet course.

Existing exercise formats, accepted answers, SRS intervals, stories, theme and temporary transliteration remain. Two misleading grammar explanations were corrected (plural sound selection, singular polite `сіз` versus plural `сіздер`). These edits still require expert review.

## Explicit scope boundary

This revision is a working foundation and a cloud pilot integration, **not completion of the full national school ecosystem brief**. No verified textbook catalogue, accredited yearly curriculum, fully reviewed Kazakh localization, complete class/assignment UI, OCR or production multi-device acceptance is claimed. See ROADMAP for release gates.
