# Latest release regression — 2026-10-20

- TypeScript: passed. Unit/integration: **145/145 across21files**, including24embedded PostgreSQL teacher/editorial checks. Full browser suite: **75/75,3.4minutes** after localization assertion updates; no tests skipped or removed. Focused first run found one remaining grade-label selector; fixed, then reran full suite.
- Root and Pages production builds passed; each actual static export smoke checked31resources, zero resource/page failures at375px and selected-book reload. Root export restored after Pages check. Vercel configuration added locally, not cloud-verified.
- Deno2.9.9: all3 actual Edge entrypoints checked;2HTTP/CORS tests passed. An initial invocation named two nonexistent entrypoints and failed; corrected to actual directories, not suppressed.
- Curriculum, engine, Python imports and104case benchmark validators passed; zero paid/model calls. `npm audit` including development dependencies: **0 vulnerabilities**.
- Dictionary AST audit covers409entries; whole-platform UI and linguistic acceptance still unfinished. Auth identity/epoch guards strengthened for Account/Classroom/CloudReview, including stale create-material selection; real multi-context auth/cloud races remain unverified.
- Existing110requirement registry converted to the six requested statuses, without adding a second registry. Gate checker intentionally exits2. External dependencies and legal review are reported separately from unfinished local software. No independent tester, physical device, Docker scratch Supabase, real OAuth/WS acceptance, connector request or deployment claimed.

Logs are ignored `.cache/release-*`; the statements above preserve outcomes without making disposable logs release deliverables. Earlier results below are historical.

---

# Current workflow/source increment — 2026-10-20

| Executed check | Result / actual scope |
|---|---|
| `npm run lint` + root/PagesNextbuild | Passed; build includes TS after final book-selection persistence fix |
| `npm test` |145/145 in21files; includes24PGlite teacher/editorial/erasureSQLchecks and5planimport checks |
| `npm run test:e2e:sandbox` |75/75 final serial rerun,3.1minutes; sourceTOC/reusedsupport and manualplanimport included |
| `BASE_PATH=/Kazakh-learn npm run build` then `node scripts/check-static-export.mjs /Kazakh-learn` | Passed; actual JS/font/assets at prefix,select/reload375px,0HTTP/page exceptions,31resources |
| `npm run build` then `node scripts/check-static-export.mjs` | Passed root equivalent;root export restored |
| Deno2.9.9 `check --config supabase/functions/deno.json` (three function index files) | All3passed |
| Deno `test --config supabase/functions/deno.json --allow-env=ALLOWED_ORIGINS supabase/functions/_shared/http_test.ts` |2/2;exactorigin denial/UTF8bytebound/malformed/missing/streamcancel |
| `npm audit --omit=dev` |0vulnerabilities |
| curriculum/engine/benchmark validators |Passed;104benchmark cases validated,0modelcalls |
| `npm run locale:audit` |0binarybranches;591UIcandidates+3shared dictionaries exported;NOT translation approval |
| `npm run readiness:check` |Expected exit2,not ready;110stable registry rows retained |

Ignored logs `.cache/phase-ab-{final-unit,final-browser,root,pages,root-smoke,pages-smoke,audit,curriculum,engine,benchmark,readiness}.log`,`.cache/edge-deno-{check,test}.log`; screenshots and resource measurements `.cache/static-check/` are local disposable artifacts, not portable independent evidence. Cache-warm reloadDOMready18msPages/19msroot not fieldperformance.

Failures fixed, not hidden: manualplanimport ambiguous selectors corrected; first account-erasure audit trigger made strictly erased-actor-only; Deno test first ran without edgeconfig and typefailed, rerun correctconfig passes without skipping typecheck; static-prefix smoke exposed selected-book reload loss, fixed separately from trajectory/mastery. No test removed/disabled. Full browser invocation exceeded an initial180s tool limit but process completed75/75; final clean serial rerun exited0.

No Docker/localSupabase reset, managedauth/PostgREST/privateWebSocket, independenttester, actualmodel/audio/nativehumanreview/physicaldevice acceptance. Official DenoGitHub releaseasset fetch denied by network;official npm platformbinary installed only inignoredcache. No new app dependency or lockfile change. No cloud request/deploy/push.

---

# Final local rerun for this increment — 2026-10-20

After the Studio history change: TypeScript passed; **135/135 unit/integration checks20files**; **73/73 browser checks**; root and `/Kazakh-learn` static export builds passed. Runtime logs `.cache/expanded-final-{unit,browser,root,pages}.log` are ignored local evidence, not portable committed artifacts. Includes actual copied-draft snapshot restoration. Earlier scoped runs below retained for transparency. No cloud/independent/physical-device acceptance inferred.

---

# Expanded lessons / Teacher local evidence — 2026-10-20

- `npm run lint`: passed.
- `npm test`:135checks20files passed, including all100 source→draft conversions,77original packs and19Teacher PostgreSQL/PGlite checks. `.cache/expanded-full-unit.log` (ignored runtime log).
- `npm run curriculum:generate`, `curriculum:validate`:100assembled,0AI,100distinct passages;1260prompt/answer-distinct tasks. Human review pending.
- Root build passed; Pages `BASE_PATH=/Kazakh-learn npm run build` passed before last Studio-only version-history addition. Root rebuilt after it. Do not infer current Pages from prior result until rerun below.
- Isolated full Playwright rerun73/73; includes77topic launches at375px and actual OCR/multipage/audio fixtures/responsive/a11y paths. This predates Studio version-history addition. `.cache/expanded-full-browser-rerun.log`.
- Post-history Platform/Population32existing tests passed; focused source-copy/save/reload/restore test passed after saving the source revision explicitly. `.cache/expanded-teacher-regression.log`, `.cache/expanded-teacher-history.log`.
- Audit production0vulnerabilities; engine/curriculum validators pass; Python4pass1skip;104benchmark cases validated without model calls. Locale audit0binary branches is not full translation review.
- No independent tester/managedSupabase/auth/physical-device acceptance; production gate remains false.

---

# Local Phase A evidence — not production acceptance

Implementation checkpoints: `4ce6fd5`, `955e218` (native contextual-definition fix). No push, merge, paid/model request, remote migration or deployment.

| Check | Observed result | Scope / limit |
|---|---|---|
| `npm run lint` | Exit0 | TypeScript, not content expertise |
| `npm test` | **130/130**,19files | Includes local PGlite/fixture integration, not managed Supabase |
| `npm run test:e2e:sandbox` | **71/71**,Chromium,2.9min | Full suite before final native-definition property fix; see focused rerun below |
| `npm run test:e2e:sandbox -- tests/e2e/culture.spec.ts` | **12/12** after final fix | Seven widths +actualerror/reload +3locale/export +axe; kk case asserts contextual definition |
| `BASE_PATH=/Kazakh-learn npm run build` | Exit0 after final fix | Static Pages-shaped build, not deployed |
| `npm run build` | Exit0 after final fix | Static root export; current `out` restored to root |
| `npm audit --omit=dev` | 0vulnerabilities | Dependency advisory scan only, not security audit |
| `validate:curriculum` |91records/8objectives/13routeunits/1draft | No complete-grade claim |
| `engine:validate` |0publishedverifiedstructures | Intentionally does not fabricate TOCs/publications |
| `curriculum:validate` |23lessons/1106schooltasks | Technical validation, not100full lessons |
| `locale:audit` |0targetedbinarybranches | Not whole-platform localization |
| `readiness:check` | **Expected exit2** |110workingrequirements; local product gate remains closed |

Retained machine-readable console evidence: `UNIT_130.txt`, `BROWSER_71.txt`, `CULTURE_FINAL_12.txt`. Full build logs reside in ignored `.cache/` during this sandbox session; reproducible commands above are authoritative. Screenshot `CULTURE_375.png` is an actual local browser capture of an original fictional module, not a physical-device photo.

## New exercised journeys

- All12culture modules independently selectable at320/375/390/430/768/1024/1440; notes, selected module and notebook persist after reload; reading session restores.
- Actual first-attempt mismatch retained; no false100% mastery or listening credit from reading. Native matching shows contextual Kazakh definitions, not the identical target word.
- Kazakh/Russian/English culture interface and actual downloaded personal-writing text; axe scoped to main content with WCAG2A/AA/2.1AA tags. These scoped passes are not full-platform linguistic/accessibility approval.
- Actual three-page textPDF: only pages2–3extracted; range/damagedPDF failures preserve corrected text and require explicit plan confirmation/selection. Existing PNG/rasterPDF real recognition tests retained.
- OCR unit fixtures: file/type/range/empty-output failures, abort-before-access, activeworker termination and bitmapclose. Fixture cleanup tests are not actual camera or poor-light physical scans.
- Config checker rejects malformed/origin-with-credentials/insecure remote URL and known publicsecret/service_roleJWT shapes. Diagnostic subprocess tested not to print synthetic secrets or configured URL; prebuild runs checker before Next. No JWT signature/network verification is claimed.

## Not performed

Independent second-agent QA (no such tool available), full8persona/manualzoom audit, physicaldevices, realSupabase reset/grants/Storage/privateWebSockets/multicontextAuth, GoogleOAuth, Vercelpreview, ownAI104case run, human Kazakh/methodical/legal approval. Existing DB/transport fixtures are not substitutes.

Catalogue remains91records/16individuallyobserved/75remaining. A successful `fetch_page` access to the historical ministry index does not add75individual searches or verify current admission. Outstanding research/software is not relabelled as an external blocker. See working registry and `OWNER_SETUP.md` for the remaining queue.
