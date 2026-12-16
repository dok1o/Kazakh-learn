# Cloud-integration regression and baseline — 2026-10-20

## Release states

- **LOCAL READY**: regression passed after cloud-specific minimal fixes.
- **CLOUD TECHNICALLY READY**: **not passed**; real Auth/JWT/PostgREST/private WebSocket/multidevice acceptance blocked by sandbox outbound-host restriction.
- **PUBLIC RELEASE APPROVED**: **no**; production/main/Pages untouched.

Baseline was clean7c5875802652496b447e5a8cfffdcf09e223e3f0. Verified recovery Git bundle `.cache/recovery/baseline-7c58758.bundle`; dependency/lockfile and migration SHA256 inventories saved locally. Session restrictions prohibit creating/switching backup/release branches; only the fixed non-main session branch was pushed. No owner changes overwritten. No dependency/lockfile/educational content changes made.

### Fresh executed results

- Before code changes:155/155unit/integration,77/77browser,TypeScript,root build/static smoke passed.
- After fixes: **156/156unit/integration across23files**, including **27embedded PostgreSQL tests**, and **77/77full browser scenarios** (3.5minutes) passed. No scenario removed/skipped to achieve green. Added hosted default-ACL regression.
- Root and `/Kazakh-learn` builds/static smokes passed;28resources/0failures each; root export restored.375/1440locale/role-boundary axe/keyboard/text-resize scenarios included; existing OCR1280scenario retained. Sizes emulated, not physical devices.
-3Deno entrypoints checked,2HTTP/CORS tests passed. Curriculum/engine/104case benchmark validation passed;0AI calls. npm audit0vulnerabilities. Local actual static export secret-pattern scan0findings; no remote-artifact scan claimed.
-10local screenshots (onboarding,Education,Explore Kazakhstan,Teacher Studio,Account at375/1440) in `docs/evidence/screenshots/`. Captures wait for actual loaded heading; first premature loading capture was replaced. They are **local screenshots, not cloud screenshots**.

### Real connector evidence

Created isolated Supabase free `til-staging-synthetic` / mffvrgbwszdyasiumrso and Vercel Hobby project / prj_SnuE4N1OZOChKK7tW1j1gfzNSraX.13existing/additive migrations applied in source order, baseline through0012. Hosted metadata confirms33public tables RLS-enabled,0auth users,0Storage buckets/policies. All provider-reported Auth/DB/REST/Storage services healthy. Realtime health reports healthy but db_connected=false/replication_connected=false with no connected clients: **not proof of a working private WebSocket**.

Hosted explicit default client grants exposed service-only AI job functions. Migration0012fix was first tested under equivalent local default ACLs, then applied only to new staging. Hosted ACL readback: anon snapshot=false, authenticated/anon claim-job=false, service claim-job=true, authenticated snapshot=true, authenticated base-room=false. Rollback-only hosted SQL probe verifies insufficient-privilege for client claim-job and Authentication required for snapshot without identity. This is real hosted database evidence, **not authenticated multi-user RLS acceptance**.

Migration name → provider version (provider clock metadata):

```
legacy_baseline       20261216184054
til2                  20261216184148
room_realtime         20261216184206
assignments           20261216184242
curriculum_engine     20261216184315
live_draft_bounds     20261216184339
editorial_workflow    20261216184423
class_management      20261216184443
live_roster           20261216184455
account_erasure       20261216184502
generated_review_roles 20261216184512
snapshot_sync         20261216184523
explicit_rpc_grants   20261216184724
```

Remote SQL submitted with comments/formatting compacted, preserving source statements; connector assigns versions rather than accepting historical filename IDs. Reconcile history before future CLI use; do not replay blindly. Baseline was a new empty project; no existing application data needed backup and none was destroyed.

Vercel staging deployment **READY/STAGED** at commit523dd22f5463e7065fd818c02d36c1910383405b:
https://til-staging-synthetic-cvptvzbpr-path2-uni1.vercel.app

First omitted-target deployment selected production in the NEW test project and was immediately canceled before aliases assigned. Explicit staging correctly maps to preview environment. First staging build failed NEXT_NO_ROUTES_MANIFEST; fixed `vercel.json` framework:null so Next static export is served as static out, without changing Next architecture. Subsequent deployment READY; existing products/domains untouched. Build logs confirm source SHA and public configuration presence; no private key supplied to Vercel. Deployment protection remains enabled; no access-control bypass.

Preview public variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Edge manager: ALLOWED_ORIGINS exact staging origin and CURRICULUM_GENERATION_ENABLED=false. Auth exact site/redirect, email confirmation and refresh rotation configured; Google unconfigured. delete-account/generate-lesson ACTIVE with verify_jwt=true (local source with shared code bundled/inlined for single-body connector). curriculum-lesson not yet deployed; no model credentials/requests/results invented.

### Exact remaining queue / objective blocker

Sandbox direct HTTPS request to staging Supabase fails SSL_ERROR_SYSCALL; outbound access is limited to allowed source/package hosts. Supabase/Vercel connectors have no remote browser or Auth Admin/session-request operation. Do not bypass the network restriction using proxies, remote test bridges or SQL-created auth.users. Required next capability is authorized network-enabled execution reaching the staging Supabase HTTPS/WSS and Vercel preview, including legitimate deployment-protection access.

Then: deploy existing curriculum-lesson bundle; create5synthetic users through real Auth Admin; apply guarded seed; verify email registration/confirmation/recovery/session-expiry/account-switch/delete; run independent contexts through Classroom/review/Live/private WebSocket/CAS conflict/offline-retry and all9personas; inspect remote client artifact for secrets; verify safe accepted-artifact rollback. Current connector health/SQL/READY status cannot close these gates. No user/model/minor data sent.

Google-provider credentials/configuration require protected owner provider setup unavailable through this connector. Own Kazakh-model parameters/credential must be in Supabase Secret Manager; expense authorization needed before real104case benchmark. Independent linguistic/methodological/physical-device/legal approval remains unchanged. Existing110registry:46local,28cloud,13external,16human,5legal,2Phase-C unfinished. Current gate checker remains only a local-to-test-cloud eligibility checker, not a production approval mechanism.

---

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
