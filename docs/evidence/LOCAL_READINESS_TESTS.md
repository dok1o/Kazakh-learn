# Local release closure evidence — 2026-10-20

## Scope and honesty

This is an **agent-owned separate self-audit**, not independent QA or human linguistic/methodological approval. No independent-agent tool, Docker scratch Supabase, physical device, managed cloud or own-model credential was available/used. No push/deployment, production/main/Pages change or paid/model call occurred. Local test-cloud eligibility is not production approval.

## Executed checks

| Check | Actual result / evidence |
|---|---|
| TypeScript | `npm run lint` passed |
| Unit/integration |155tests /23files passed, including26embedded PostgreSQL security/workflow tests; `.cache/gate-unit.log` |
| Full browser suite |77/77passed,3.8minutes; `.cache/gate-browser.log`; final confirmation includes additional keyboard/text-zoom assertions |
| Locale/self-audit |kk/ru/en switching at375/1440px: navigation, School, Studio/review, Live/backend-required, account boundaries;2/2passed. Keyboard Tab/Enter and200%text resize added and passed on follow-up (`.cache/gate-zoom.log`) |
| Responsive journeys |320,375,390,430,768,1024,1440px existing suite; no physical-device claim |
| Production builds |root and `/Kazakh-learn` passed, root export restored (`.cache/gate-{root,pages,root-restored}.log`) |
| Actual static export |root and Pages-prefix each28resources, zero resource/page failures and selection/reload success; local DOM-ready46ms/21ms diagnostic only, not field performance |
| Edge |Deno actual3entrypoint checks plus2HTTP/CORS tests passed; no remote Edge invocation |
| Dependencies |`npm audit` all dependencies:0vulnerabilities at execution |
| Curriculum |curriculum/engine/generation/schema/coverage validators passed;100lessons/1260tasks/106foundations/12culture routes retained;0full-annual verified routes; not independent semantic approval |
| Import tooling |5Python tests:4passed,1optional OCR skip (tool-dependent); actual Kazakh raster OCR confirmation also passes browser journeys |
| Own-model benchmark |104authored cases/13categories validated;0model requests, no model-quality result |
| Localization |644shared dictionary entries complete; expanded AST binary-literal locale audit0findings;726UI candidates plus dictionaries exported for independent native review |
| Secret-pattern check |260tracked/export text files plus Git history; only intentionally synthetic `sb_secret` public-config test fixtures found, no private-key/provider/GitHub-token patterns. Pattern-based, not exhaustive certification; no secret values printed |
| Registry |same110IDs,44local/28cloud/13external/16human/5legal/4Phase-C unfinished; `readiness:check` succeeds for test-cloud gate only |

## Persona coverage and boundaries

Newcomer/beginner: onboarding and persistence; tourist: cultural routes/dictionary/notes; school student: book/topic selection, optional diagnostic, private OCR/confirmation/recovery; teacher: manual local builder, plan import/reload/review and unconfigured-backend states. These flows run mobile/desktop with language changes. Methodist/admin: local version review/export and honest server-role-required boundary; no fake local role elevation. Live participant: no-backend/join validation boundary, not a fabricated authenticated room. Real multi-user teacher/student/outsider/methodist/admin acceptance is reserved for authorized synthetic cloud.

Checks cover actual buttons/forms/navigation/local storage, empty/error recovery, axe rules and representative keyboard/text resize. A grammar suffix contrast failure was fixed in the component, not suppressed. Corrupt learning-state storage now preserves the original and displays recovery guidance; tested edits do not overwrite it. Cloud consent/serialized writes/conflict stop/account-switch stale-response mocks pass. These mocks do not prove actual multi-device networking. Studio/engine late-response guards are implemented; full managed-network race scenarios remain part of cloud verification, not independently certified here.

## Security acceptance boundaries

Embedded PostgreSQL exercises owner/member/outsider isolation, revisions, independent review/no self-approval, class/assignment/Live controls and personal snapshot CAS bounds. Seed test proves idempotence and rejection of non-test identities. Managed Auth claims/grants/PostgREST/RLS/private Realtime/Storage/SMTP and OAuth still require real requests in the synthetic project. No browser Storage upload path is provided; verify no public buckets/policies rather than inventing a cloud-upload result.

Personal snapshot sync is opt-in per sign-in session, stops on conflict and invalidates identity-stale responses. It does not turn user-edited progress into school grades. Real minors/public production require Kazakhstan legal/privacy/hosting review, permitted source/audio rights and human approval. None is self-assigned.

## Reproduction and retention

Commands and cloud integration/rollback sequence are in `docs/OWNER_SETUP.md`. `.cache/` logs are execution diagnostics and are intentionally not committed; this evidence report preserves results. Source, SQL, tests and the existing110registry are versioned. Current date is2026-10-20; historical migration IDs and older dated sections are preserved rather than relabelled as new verification.
