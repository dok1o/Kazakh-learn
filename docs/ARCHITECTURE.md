# Architecture — TIL 2 foundation

## One product, one exercise engine

```
GitHub Pages /Kazakh-learn/ — Next static export
  App shell → Explore | Education | Teacher Studio | Account | Live
    Explore lesson content ─┐
    Teacher draft adapter ──┴→ LessonPlayer → AttemptEvent → SRS + history
                                                  └→ personal notebook (opt-in)
    PracticeSession ← snapshot of encountered material + errors + due dates
    School planner → local structured preferences + four-skill task framework
    Teacher editor → validated local drafts + revision backups + JSON export
  Optional Supabase JS → Auth / PostgREST RPC / Edge Functions
    PostgreSQL roles/RLS → room state, private keys, answers, aggregates
    generate-lesson Edge → bounded, server-only provider adapter → schema validation
```

No Next API routes, Server Actions or production Node server are required. `BASE_PATH` is normalized in `next.config.ts` and exposed for public artwork/QR URLs. School, studio, account, culture and live views are lazy-loaded.

## Domain ownership

- `src/modules/assessment`: Zod event contract, first-attempt summary, non-destructive v1 migration.
- `src/modules/practice`: session selection, source/reason and frozen exercises.
- `src/modules/auth`: optional Supabase singleton, auth/recovery UI, opt-in cloud snapshot transfer.
- `src/modules/education`: school preference schema, editable topic framework, cultural language miniatures.
- `src/modules/teacher`: draft editor, input validation, shared-engine adapter, live-session UI.
- `supabase/functions/_shared/lesson-schema.ts`: same runtime lesson schema consumed by frontend and Edge generation. No secrets in this shared file.
- `src/lib/store.tsx`: local domain orchestration and persistence. Deprecated v1 points/counters remain as backup fields, not product features.
- `src/components/Dialog.tsx`: focus containment, Escape dismissal, focus restoration.
- `src/lib/i18n.ts` and `product-i18n.ts`: existing dictionary and trilingual new product copy. Legacy inline EN/RU strings and Kazakh fallbacks are explicitly unfinished.

## Assessment invariants

`sessionId + exerciseId + elementId + attempt` is a logical unique unit; `id` is the transport/event identifier. Both are deduplicated. Matching uses one `elementId` per pair. Exposure and self-reported pronunciation never count as correct. Skips are separate. Retries never replace first attempts. `summarize` is the only Explore denominator computation and returns null for absent evidence. Preview events never reach the learning store. The user does not see an accuracy score or XP.

Server school answers have a `(room_id, user_id, stage)` primary key and are evaluated against the private stored lesson, never client-supplied correctness. The current pilot supports one first response per block, not arbitrary retry policies or matching blocks in live rooms.

## Persistence

- Read `til-state-v2` first, otherwise migrate `til-state-v1`; never overwrite v1.
- Keep historical lesson completions and SRS records. Do not reinterpret legacy accuracy as first-attempt events.
- `notebook` membership is independent from `vocab` scheduling and `events` history.
- Current lesson answers/selection/tiles/matching state and practice snapshot use sessionStorage for same-tab reload recovery. Closing the tab is not a guaranteed resume boundary.
- School plan and teacher library use separate localStorage keys. Teacher revisions are backed up and exportable as JSON.
- Cloud `learner_snapshots`: explicit initial transfer, insert-only per account; existing cloud history cannot be silently overwritten. Restore first backs up the device state. **This is snapshot transfer, not ongoing automatic cross-device synchronization.**

## Live consistency

The pilot uses **2.5-second authenticated server polling**, not Supabase Realtime/WebSockets. That is a deliberate honest initial transport: reconnect/reload obtains authoritative room state. QR codes are genuine join URLs. Room controls use a revision precondition; answer submission and teacher control take a row lock. Answer keys never appear in the student projection. Lobby/Active/Paused/Finished are persisted server states. Reports are real aggregates and CSV contains only numeric fields, no public student rankings.

## Design tokens

Paper `#f7f3ea`, graphite `#182522`, forest `#1b5d4a`, muted jade `#2f7d63`, sand and restrained saffron. Manrope + Golos Text; original Alatau SVG artwork, not a photograph. Flat 8px controls, subtle 12px panels, editorial rows and 44px tap targets. Existing class name `btn-3d` remains only as a compatibility selector; its raised shadow and press displacement are removed. Dark semantic tokens and reduced motion remain.

## Further refactoring

Extract the remaining Screens features into domains; replace permissive optional-field legacy exercises with a discriminated schema; paginate event history; add explicit automatic-sync conflict resolution; separate school instruction language from UI copy completely. Do not introduce three independently maintained exercise players.
