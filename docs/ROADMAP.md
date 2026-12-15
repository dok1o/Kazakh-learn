# Release roadmap and acceptance status

## Implemented and locally tested

- [x] Editorial home, original Kazakhstan-inspired artwork, two learning directions and teacher entry.
- [x] Flat controls, module curriculum route, removal of game HUD/path/results.
- [x] Translation hint modes + separate transliteration preference.
- [x] Personal notebook separated from SRS; automatic save toggle, manual course-word/phrase save/remove, source and difficult flag.
- [x] First-attempt event accounting, skips, ungraded exposure, pair-level matching, duplicate protection.
- [x] Stable history-based practice; explicit reason and same-tab session resume.
- [x] Non-destructive v1 migration; corrected hydration write guard.
- [x] More complete plural grammar explanation, form table, common error and numeral comparison.
- [x] School grade/language/subject/quarter preferences and manual textbook/topic; editable four-skill self-study framework.
- [x] Teacher local library/editor, ordering, answers, rubric field, revision backups, JSON import/export, shared-player preview, TXT input validation.
- [x] PostgreSQL migration and RLS/RPC contracts tested in embedded PostgreSQL.
- [x] Local browser tests across 7 requested widths, typing/tiles, persistence and automated accessibility on home/lesson.

## Implemented integration; external staging acceptance still required

- [ ] Supabase Google/email signup/login/confirmation/recovery/logout/session restore on a configured project.
- [ ] Opt-in initial guest transfer and cloud snapshot restore with two real accounts/devices.
- [ ] Verified teacher room creation, QR/code join, board, server state controls, answers and aggregate report on real Supabase.
- [ ] AI draft generation through an operator-selected provider and Edge Function. Output schema and permission contracts are tested; actual model calls are not.
- [ ] Delete-account Edge Function deployed and end-to-end verified.

These are **not fake local simulations**: without the service they show explicit unavailable states. They also must not be described as production-tested merely because source code and SQL tests exist.

## Not implemented / content not available

- [ ] Verified official textbook/program catalogue, editions, source/licensing records, yearly hierarchy and teacher-reviewed 11th-grade pilot.
- [ ] Full class management/invites, class QR invitations, assignments, asynchronous assigned lessons and individual reports. SQL class ownership foundation only.
- [ ] WebSocket/Supabase Realtime transport and multi-client reconnection/load testing (pilot currently polls).
- [ ] PDF/DOCX extraction, scanned OCR, private document storage/virus scanning.
- [ ] Per-block AI regeneration and rich version-diff UI.
- [ ] Independent school task formats/rubrics beyond local four-skill prompts and pilot text-response live blocks.
- [ ] Fully reviewed Kazakh UI and learning content; remaining inline EN/RU strings centralized.
- [ ] Comprehensive grammar reference, full alphabet course and all requested cultural articles with verified sources.
- [ ] Native audio recordings, recording/playback consent flow, no automatic speech scoring promised.
- [ ] Automatic ongoing cloud synchronization, offline PWA, accessibility review on real assistive technology.
- [ ] Measured Core Web Vitals / Lighthouse budgets, event compaction and low-end device profiling.

## Production gates (owner approval required)

1. Review this branch and the working local workflows.
2. Provision an isolated test Supabase project; run migrations and the two-account acceptance checklist.
3. Independent SQL/RLS/Edge security review, abuse tests and consent/deletion audit.
4. Qualified Kazakh teacher reviews content; authorized sources establish a real pilot curriculum.
5. Legal review for Kazakhstan personal data, minors/consent, hosting location and AI provider processing/retention.
6. Real iOS Safari/Android/desktop accessibility and keyboard tests; validate visual design at all target sizes.
7. Only then approve merge and manually publish. No production deploy or merge has been executed by this work.
