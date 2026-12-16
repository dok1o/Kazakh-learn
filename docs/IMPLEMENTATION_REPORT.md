# Continued staging acceptance — 2026-10-20

This section supersedes the deployment/test claims below. Provider timestamps are retained verbatim as metadata; the session date is October20. **LOCAL READY yes / CLOUD TECHNICALLY READY no / PUBLIC RELEASE APPROVED no.** No production/main/Pages publication.

- Local regression rerun: TypeScript/lint,156unit tests across23files, static build and77Chromium E2E passed. Logs `.cache/integration/next-{types,unit,build,browser}.log` are local transient execution records, not remote acceptance.
- Actual GitHub-hosted cloud run49881955547 completed **failure** at source49982de. Checks API annotations are accessible even though full-log/artifact downloads redirect to hosts blocked by this sandbox. Supabase Auth health200; generate-lesson and delete-account exact-origin OPTIONS200 and unauthenticated401. Protected Vercel Preview302, automation credential absent; both browser viewport cases fail explicitly for missing provider automation secret, not pass/skip.
- curriculum-lesson is deployed (JWTtrue, latest connector version3), but real HTTP probes return503 for preflight and unauthenticated POST. ACTIVE metadata was insufficient. Complete immutable119413-byte artifact retains all91catalogue records and validators. Changing GitHub raw redirect URL to canonical raw URL did not resolve runtime boot. Requires provider Edge boot logs/full-source deployment debugging; not marked complete, not attributed merely to missing model credentials. Generation stays disabled;0model calls.
- Managed readback:33/33public tables RLS,0Auth users,0buckets/policies. anon/authenticated cannot claim curriculum jobs; authenticated cannot read internal Live base; intended snapshot RPC remains allowed.13migration history preserved; no bucket needed for local OCR/audio. Authenticated tests have not completed; no synthetic Auth/WS success inferred.
- Two explicit external runner inputs are documented in OWNER_SETUP: staging-only server key and Vercel Protection Bypass for Automation secret, entered only through GitHub Secret Manager. Secret administration API403; no key retrieved/printed. Real SMTP/Google/physical/native/model/legal reviews remain separate.
- Independent review ZIP exporter now includes100lessons/1260exercises/106foundations/12culture,91catalogue references, UI/source/objective material, per-material hashes, comment TSV and5legal decisions, all pending. See METHODOLOGY_REVIEW and PRIVACY_PILOT.13external dependencies categorized in AI_INTEGRATION; no duplicate registry and no independent approval assigned.
- Existing110registry unchanged46local/28cloud/13external/16human/5legal/2unfinished. Deployed frontend still historical523dd22; current branch SHA parity **not achieved**. Do not promote this release candidate until runtime503, credentials, remote regression and deployed SHA parity are resolved.

---

# Cloud integration increment — execution record 2026-10-20

**LOCAL READY: yes; CLOUD TECHNICALLY READY: no; PUBLIC RELEASE APPROVED: no.** Provider resource timestamps report December16; those are retained as provider metadata, not substituted for the session date or used to infer future legal/source verification.

Verified baseline HEAD7c5875802652496b447e5a8cfffdcf09e223e3f0, clean worktree;155/155unit and77/77browser tests rerun before code changes. Recovery bundle verified locally. Session branch is fixed: no backup/release branch was created; a Git bundle is the non-destructive recovery substitute. Only arena/dbfc81db-kazakh-learn was pushed; main/Pages and existing Vercel products were not modified.

Created separate free Supabase `til-staging-synthetic` (mffvrgbwszdyasiumrso) and Vercel Hobby project of the same name.13migrations applied in order: legacy baseline through0011 plus reviewed0012explicit_rpc_grants. Managed schema:33public tables with RLS,0auth users,0Storage buckets/policies. Do not report synthetic-user/Classroom/Live acceptance: no users have yet been created via Auth Admin.

Actual cloud ACL inspection exposed a real defect absent from the original harness: Supabase's explicit anon/authenticated default EXECUTE grants survived REVOKE FROM PUBLIC. Fixed by additive0012allowlisting only existing TIL function names, preserving authenticated UI RPCs and service-only AI jobs. New harness models hosted default grants;27SQL tests pass. Hosted readback and rollback-only SQL privilege tests confirm denied service-job/internal-base access and unauthenticated snapshot refusal. This is database evidence, not JWT/PostgREST/browser acceptance.

Vercel initially chose production when target omitted: immediately canceled dpl_DU6GFRZHa6PuHWUSQbrZJTVUZXC1 before alias assignment in the newly created test project. Explicit staging maps to environment preview. First staging build revealed NEXT_NO_ROUTES_MANIFEST from nextjs preset + out; corrected tracked vercel.json framework:null (Next itself/static export unchanged). Deployment dpl_AWudVpQZMPd5vELUd4S4xowX4KsQ of523dd22f5463e7065fd818c02d36c1910383405b is READY/STAGED:

https://til-staging-synthetic-cvptvzbpr-path2-uni1.vercel.app

This is an actual deployed staging URL, **not a fully browser-verified working cloud product**. Vercel account deployment protection may require owner sign-in; no bypass/access policy was weakened. Preview-only public Supabase URL/publishable-key variables configured. Auth exact redirect/site URL, confirmation-on email and rotation configured. delete-account and generate-lesson Edge functions deployed with JWT verification; CORS exact staging origin and CURRICULUM_GENERATION_ENABLED=false set. Own-model parameters absent;0model calls. curriculum-lesson is not deployed yet (multi-file source bundle remains prepared locally), and no curriculum AI success is claimed.

Objective blocker: sandbox direct HTTPS to mffvrgbwszdyasiumrso.supabase.co fails SSL_ERROR_SYSCALL under outbound-host restrictions. Neither connector exposes browser sessions/Auth Admin requests. No proxy, fake Auth, SQL-created auth identities, polling-as-WebSocket or production test fallback used. Real email delivery/recovery/OAuth, multicontext RLS/Classroom/review/Live/CAS/account deletion, deployed bundle scan and browser screenshots remain pending network-capable execution. Google credentials/provider setup and own-model Secret Manager configuration/spend agreement also remain external.

Screenshots in docs/evidence/screenshots are explicitly local baseline375/1440px, not Vercel/cloud evidence. Existing110registry retained:46local/28cloud/13external/16human/5legal/2unfinished (PhaseC acceptance). No linguistic/methodological approval changed. Further integration acceptance requires network access to the staging Supabase/Realtime and Vercel hosts; do not request production approval yet.

---

# Final local release disposition — 2026-10-20

Supersedes historical progress snapshots below. Local test-cloud gate is open, not production approval. Same110registry IDs:44Completed & Locally Verified,28Implemented—Cloud Verification Required,13External Dependency Required,16Human Review Required,5Legal Review Required,4Unfinished (Phase C authorization/deployment only). No unfinished local row; `npm run readiness:check` succeeds.

Implemented remaining locale branches/native learning metadata, race invalidation, opt-in personal CAS cloud sync with conflict stop and guarded synthetic test seed. Agent-owned kk/ru/en mobile/desktop role-boundary self-audit is separate from independent human QA.155unit/integration tests including26embedded PostgreSQL checks pass; current browser/build/static/security results are recorded in `evidence/LOCAL_READINESS_TESTS.md`. No cloud/multi-user/AI/human success inferred.

All91source searches are accepted complete; no repeat research.100lessons/1260tasks/106foundations/12culture routes remain, with0verified full annual coverage and0new human approvals. Unavailable TOCs, own-model parameters, permitted audio/native review and physical devices are external evidence, not fictitious implementation claims or circular test-cloud blockers.

Next action requires connecting Supabase and Vercel; preview push, if needed, separately requires current-branch permission. No push/merge/main/Pages change, project creation, paid/model call or remote migration occurred. See OWNER_SETUP for migrations through0011, seeds, Auth/Edge/Storage/Realtime, integration and rollback.

---

# Current local workflow increment — 2026-10-20

**A unfinished; B independent acceptance not passed; C closed.** This dated section supersedes historical counts below.

- Added actual Studio server-review UI: separate independent methodist/admin roles, immutable versions, comments, six objective/source/language/safety checks, changes requested, approval and publication RPCs. Editing returns to Draft; no self-approval. No actual human approval is claimed.
- Added private manual ҚМЖ/КТЖ import: bounded TSV/text, preview/correct/confirm, save/reload/reuse/delete without AI. Five parser tests and mobile browser scenario pass. Input is not auto-published or uploaded.
- Classes: rename, rotate invitation, remove member, track book/topic; assignment pre-work editing with server rejection after work starts. Completion-status counts and formula-escaped CSV exclude response text and do not infer achievement grades. These cloud-bound UI actions still need real authenticated multi-context browser checks.
- Live: owner-only roster/current-stage answers and presentation, stale-room refresh rejection and auth-identity cleanup. SQL checks cover membership/ownership, pause, idempotence/revisions; genuine private WebSocket/reconnect remains unverified.
- Security: owner account erasure cascades owned materials/classes; retained immutable audit actor references are anonymized only after actual auth-user deletion. Migration0010 closes a legacy generated-cache approval bypass: only independent methodist/admin review, never requesting teacher/self. All24teacher SQL tests pass (PGlite, not managed Supabase).
- Catalogue remains91records: **42 individually observed /49pending**. One exact Mektep9language2019 complete teaching TOC extracted (9sections/36headings), independent review pending. Provenance/ISBN/page-discrepancy and clearly labelled optional reused skill support are runnable in UI; not textbook-equivalent lessons or annual coverage. Verified published structures/full annual routes remain0. Existing100lessons/1260tasks unchanged.
- Account now kk/ru/en, generic localized failures and reset of snapshot availability on identity change. Whole-platform localization remains incomplete; review export now591UI candidates plus3shared dictionaries, pending independent language review.
- Actual static-prefix smoke discovered selected catalogue book was not restored unless a topic was started. Fixed with separate validated selection storage, without changing school position or granting mastery. Root and `/Kazakh-learn` browser smoke now pass selection/reload and375px overflow; no broken resources/page exceptions. This is local static hosting, not deployed Pages/Vercel.

Checks: **145unit/integration21files**, **75browser scenarios** final serial rerun; TypeScript/root+Pages builds;3Deno entrypoint typechecks and2Deno HTTP tests; production dependency audit0vulnerabilities;curriculum/engine/104benchmark validation with0model calls. Cache-warm static reload DOM-ready18msPages/19msroot is only a local diagnostic, not field performance or a competition benchmark. See `docs/evidence/LOCAL_READINESS_TESTS.md`.

Remaining local queue:49individual catalogue observations plus complete edition/part/TOC/objective/quarter routes; independent full110requirement reconciliation/14conditiongate; remaining kk/ru/en UI; complete own-model scenario/adaptor UX; native permitted listening material; deeper Teacher/Live/admin/role UX and real multi-context verification; independent8persona/accessibility/security/performance review. No independent-agent tool is available here; agent-owned tests are not independent QA. Docker absent prevents local Supabase reset; no cloud connector request, remote migration, paid request, push, merge or deployment.

---

# Current local increment — 2026-10-20

**Phase A remains incomplete; Phase B independent acceptance and Phase C are not passed.** This section supersedes historical counts below.

- 77 new original supplemental reading lessons, seven per grade1–11; **100 distinct school passages /100 factory lessons /1260 prompt-answer-distinct tasks** total. Grade/quarter allocation is editorial, not a verified official annual programme. Human linguistic, age, difficulty and methodological approval is pending. 106 compact foundations remain separate.
- Each new pack includes original narrative, goals, theory, grammar/examples, contextual vocabulary, dialogue, comprehension, writing/speaking, pitfalls, rubric and revision. No synthetic listening credit. Direct launch from any of seven topics per grade; independent grade/topic/writing restoration verified at375px.
- 1106 pre-existing task records remain byte-identical;154 appended. Legacy SHA256 `68805ee74348850ca44e566ad4e641617a5e14cfbca5cc771dc5a59735616947` tested.
- Teacher can copy any100 school lessons into a new independent editable draft, save/reload, inspect saved local snapshots and restore an earlier revision without approval. Unkeyed preview blocks are exposure, not listening/repetition grading. Browser-tested; not server-reviewed publication.
- Live invitations clear conflicting restored lesson/room state. New additive SQL migration bounds client-bypassed draft payloads, serializes room creation limits, and rejects nullable control revision/state/stage.19 PostgreSQL/PGlite checks pass; no real Supabase WebSocket/auth claim.
- Primary publisher observations recorded for seven further catalogue records: **23/91 observed,68 still without primary observations**. Exact grade10 humanities/STEM literature ISBNs differ and must not share inferred TOCs. Atamura11 part1 does not establish part2/year. **0 complete verified TOCs/0 complete verified annual book routes** unchanged.

Final checks after all executable changes: TypeScript;135 unit/integration checks20files; root and `/Kazakh-learn` static builds;73 full browser checks including local snapshot restoration. Production audit0 vulnerabilities. Python4pass/1optional skip.104 benchmark cases validated,0 model calls. Locale audit0binary branches is NOT whole-platform translation approval.

Full browser first run had a trace-file collision caused by this agent concurrently launching another Playwright run into the same output directory; isolated full rerun passed73/73. Teacher-history test initially expected a source-title snapshot before saving that title; corrected test now saves both revisions and verifies actual restoration. No tests removed or disabled.

Remaining software/research is not relabelled as an external blocker:68 individual primary-source searches; exact TOCs/edition splits/objective and annual-programme routes; remaining full Teacher/review/publication/Live workflows; full kk/ru/en localization; own-model scenarios/adapters; native permitted audio; all110 acceptance criteria and14-condition gate; independent8-persona/security/privacy review. Real Supabase reset/WS/OAuth/cloud and physical devices unverified. No connector request, paid API call, remote migration, push or deployment.

---

# Final-completion request — current local Phase A status

**Not production-ready. Phase A remains open; no Phase B independent acceptance or Phase C cloud work has been claimed.** The earlier reports below are historical snapshots, not cumulative proof of completion.

New executable work in this increment:

- Replaced four ephemeral Culture miniatures with **12 standalone original cultural modules**: first encounter, Almaty, Astana, hospitality, dastarkhan, Green Bazaar, Nauryz, Turkestan, Jetisu, nature, music and modern city. Each has distinct kk/ru/en story, language explanation, three contextual words, dialogue, comprehension and mixed practice, open writing/speaking prompts. This is **not** a claim of 12 additional substantial school lessons.
- Registered **36 cultural vocabulary entries** and shared lesson-player sessions. No forced sequential prerequisites, no points/lives, no fabricated audio/listening. Actual first-attempt errors enter the shared history; reading exposures do not count as correct answers. Cultural lessons do not silently append to the core sequential syllabus.
- Per-module writing/selected module persist across reload, manual dictionary save/remove uses the global notebook, translation/transliteration preferences are reused. Personal writing exports locally; no automatic cloud upload. All original language/cultural material remains **pending independent review**. Export: `npm run review:culture` → `docs/review/CULTURE_KK.md`.
- Local OCR now supports cancellation, terminates active recognition, releases image resources and refuses to replace corrected text after abort/failure. Added actual three-page **text PDF** browser check (select pages2–3), out-of-range/corrupt-file preservation, plus unit tests for unsupported/oversized/range/blank/cancel cleanup. Prior actual image/raster-PDF checks retained.
- Fixed blank preferred Supabase key masking legacy anon key. Shared public-config inspection rejects malformed/non-origin/insecure remote URLs and known privileged public keys. Safe doctor runs **before build/dev**; diagnostics never print configuration values. This shape check is not JWT signature validation or proof that every possible secret is absent.
- Added a **working requirements registry** and conservative `readiness:check` (expected exit2). It explicitly distinguishes unfinished software/research from external/human verification. The registry is not yet declared exhaustive, and the final14-condition contractual gate has not passed.
- Added `docs/OWNER_SETUP.md` and clarified `.env.example`: public build keys vs server secrets vs OAuth console settings vs unavailable TTS/ASR. No unimplemented service variable is advertised.

Local evidence: **130/130 unit/integration checks,19 files; root and `/Kazakh-learn` static builds passed; production dependency audit0vulnerabilities.** The full browser regression passed **71/71**; after the final Kazakh-definition fix all12culture checks passed again. Precise revision scope and retained console results are in `docs/evidence/LOCAL_READINESS_TESTS.md`. These are this agent's local checks, not independent Phase B QA or physical-device evidence.

Coverage remains **23 original long passage lessons +106 compact foundation units**, **1106 school exercises**, **91 catalogue records /16 individually observed /75 remaining**, **0 complete verified TOCs /0 full-year verified book routes**. Culture modules and exposure screens are not used to inflate these school counts. The ministry index was accessible through `fetch_page`; remaining75searches are unfinished research, not a proven network impossibility. No new catalogue records were marked individually researched by that access check.

Open work is explicitly queued in `data/readiness/requirements.json` and `docs/OWNER_SETUP.md`: at least77additional substantial school lessons, complete edition/programme mapping, full teacher/class/assignment/review/publish and Live journeys, whole-platform localization, native audio/TTS-ASR, own-model scenarios, independent8persona audit/security/privacy/realSupabase acceptance and eventual test-only cloud showcase. No push/merge/production deploy or paid/model API requests in this increment.

---

# TIL 2.0 — отчёт о реализации

## Автономное наполнение — актуальное состояние текущей ветки

Следующие числовые показатели заменяют более ранние срезы ниже. Задача целиком **не завершена**.

### Реальные результаты

- **106 единиц общей базы знаний** в 15 категориях, объяснения/примеры/ограничения/ошибки/зависимости/авторские цели; без выдуманных официальных кодов. Это pending-материалы, не 106 экспертно подтверждённых правил.
- **1106 различных заданий**, 21 тип, 106 явно записанных именных парадигм. 1000 property-based прогонов плюс регрессии. Проверки схем/уникальности/выбора ответов не заменяют лингвистическую экспертизу.
- **23 развёрнутых оригинальных урока с разными текстами** (12 книжных + 11 программных) и отдельно **106 компактных базовых материалов**. Все 106 открыты и проверены в UI; сохраняются ответы и письменная работа. Их нельзя выдавать за 106 новых сюжетных текстов или полных школьных уроков. Цель 100 развёрнутых уроков ещё не достигнута.
- Новое точное издание Арман-ПВ 11 STEM, ISBN 978-601-318-295-7: первая подтверждённая тема, научный стиль, оригинальный контекст проверки исторических источников. Factory теперь сверяет реальный предмет исходного материала, без индивидуального книжного движка.
- Очередь содержит все **91** издание, локальные метаданные проверены по обязательным полям; индивидуальные внешние наблюдения есть для **16**, для **75** ещё предстоит поиск. Три разных Арман-ПВ PDF просмотрены; два литературных издания с разными ISBN сохранены отдельно, повреждённый narrative не импортирован. Частичных книжных структур с уроками 5, полных TOC 0.
- OCR полного пользовательского пути проверено на 375/1280 px: изображение и растровый PDF, редактирование, подтверждение, произвольная тема №25, запуск с согласия и reload. Ни одного внешнего OCR/AI-запроса.
- Аудио: kk-only gate, скорость, опциональный приватный IndexedDB-кеш разрешённых записей, привязка к SHA-256 текста, удаление и восстановление. WAV в тесте — технический fixture, не запись носителя. Системный TTS не экспортирует waveform; собственный TTS ещё не подключён. Проверенных общих записей 0.
- Методический workflow Studio: версия материала, комментарии, запрос доработки, локальная проверка, инвалидация после редактирования, снимки и экспорт Markdown/JSON. Это не полномочие публикации и не серверное подтверждение личности рецензента. Из базовой библиотеки доступен экспорт для учителя; CLI реально экспортировал 106 Markdown-пакетов.
- **71** двуязычная ветка School/Studio/Live расширена казахским вариантом; добавлены переводы OCR/аудио/навигации, казахский новый черновик. Автотесты словарей и AST-аудит работают. Полная локализация SchoolLearning/каталога/всего Explore/аналитики остаётся незакрытой; авторские переводы не прошли лингвистическую вычитку.

### Итоговая техническая проверка

**116/116 unit/integration**, **58/58 браузерных тестов**. Root и GitHub Pages subpath static builds успешны. Старые тесты не удалены; уточнена область книжного теста №1, исправлена обнаруженная регрессия из-за дополнительного select в аудиоблоке. CLI собрал и валидировал материалы; повторный запуск дал 23/106 cache hits. `benchmark:validate` проверил **104 случая / 13 категорий**, без обращения к модели. Никакой внешней AI-приёмки или методической экспертизы не было.

Дополнительно выполнены `validate:curriculum` и `engine:validate`: официальный публикационный manifest остаётся пустым (частичные авторские материалы не приравнены к утверждённой публикации). Python importer: 4 успешных теста, 1 пропущен из-за отсутствия необязательного инструмента; не заявляется 5/5.

### Что ещё нужно реализовать (не внешние блокеры)

1. Расширить длинные оригинальные уроки: их 23, а не 100. Доработать компактные материалы до требуемой полноты там, где это педагогически оправдано.
2. Выполнить независимый поиск остальных 75 записей и извлечь разрешённые EPUB/TOC; доступность ссылок ещё не означает обработку содержания.
3. Проверить и наполнить официальные маршруты остальных классов и полное целевое/часовое покрытие 11 класса. Сейчас 13 связанных разделов не равны полному году.
4. Завершить оставшиеся inline-переводы и облачную пользовательскую связку review → verified approval → publication. Локальная проверка уже работает, но не подменяет это.
5. Проверить каждый новый языковой материал по конкретному достоверному источнику и с преподавателем; generic curricular-context reference не закрывает эту работу.

### Внешние зависимости и минимальные действия владельца

- Настроить собственную модель серверными `KAZAKH_AI_BASE_URL` (полный HTTPS endpoint), `KAZAKH_AI_API_KEY`, `KAZAKH_AI_MODEL`, `KAZAKH_AI_PROVIDER` (`openai-compatible` или `rest`). Протокол не означает стороннюю модель. После настройки: `npm run benchmark:run -- --limit=5`, затем полный запуск/человеческая оценка. Не передавать секреты через чат и `NEXT_PUBLIC_*`.
- Предоставить методиста/носителя для независимой проверки экспортов; правила хранения детских данных и inference-логов согласовать до обработки реальных работ.
- Для облачного review/publish нужны настроенный Supabase, применённые после отдельного разрешения миграции и проверенные роли. В этой работе облако не изменялось.
- Для качественного аудирования нужны разрешённые записи носителей либо endpoint казахского TTS, права на кеширование и подтверждённое качество. Подмены русским голосом нет.
- Если есть законно доступные точные оглавления/EPUB, их можно предоставить для частного импорта; не требуется передавать полный защищённый учебник в публичный репозиторий.

Подробная матрица: [TEXTBOOK_COVERAGE.md](TEXTBOOK_COVERAGE.md), `data/curriculum/factory-coverage.json`, `data/curriculum/processing-queue.json`. Изменения только в текущей ветке; push/merge/deploy не выполнялись.

---

## Архив предыдущих этапов (показатели ниже исторические)

## Текущее продолжение от 672c036 — массовый конвейер (незавершённый этап)

Этот раздел заменяет прежние показатели ниже; нижние разделы оставлены как история реализации.

### Реально добавлено

- Общий Lesson Factory: 22 оригинальных текста/урока (11 книжных тем + 11 программных сценариев), классы 5, 6, 10, 11. Книжные темы основаны только на подтверждённых начальных заголовках четырёх изданий, не на выдуманных полных оглавлениях.
- 13 разделов маршрута 11 класса имеют запускаемые материалы; это не полный годовой план и не покрытие всех целей. Для остальных классов полные программные маршруты не созданы.
- 21 единица знаний в 15 категориях, 289 различных пар условия и ответа, 21 тип заданий. Контролируемые явные формы, проверка уникальности, графа зависимостей и схем; методическая/возрастная/полная семантическая экспертиза НЕ выполнена.
- CLI import/map/generate/validate/coverage; фильтры книги, класса, предмета, программной четверти; атомарный кеш и resume, журнал ошибок, безопасное разделение частного импорта. Повторная сборка 22 уроков использовала 22 cache hits без пересоздания.
- Локальный OCR казахских изображений и PDF: фактически исполнены изображение и растровый PDF в браузерном тесте без внешних запросов. Editable подтверждение порядка, права на материал, ограничение размера/страниц. Результат не публикуется автоматически.
- Сопоставление своей темы с подтверждённым материалом по классу/предмету, отказ для неизвестного номера, ближайшие доступные темы, локальный личный/учительский источник. Исправлены противоречивые уведомления и сохранение выбранной импортированной темы.
- kk-only browser TTS при наличии подходящего голоса, локальное открытие записи носителя. Проверенных общих записей 0; реальное качество TTS и освоение аудирования не заявляются.

### Проверки этого состояния

- Полный `npm test`: **110/110**, 13 файлов.
- Полный `npm run test:e2e:sandbox`: **52/52**, включая реальный PNG/raster-PDF OCR, 13 программных кнопок, школьный прогресс, мобильные размеры и accessibility.
- `npm run build`: успешно; `BASE_PATH=/Kazakh-learn npm run build`: успешно; `git diff --check`: успешно.
- CLI import → map → generate для книги 11 класса → validate: исполнено; все 22 урока и 289 заданий проходят техническую проверку. Это не подтверждение педагогом.

### Незакрытые требования

100 оригинальных уроков и 1000 упражнений не достигнуты. Нет 100% индивидуального поиска по 91 записи, полных TOC, полных годовых маршрутов, массового наполнения 1–11 классов, методического approval, облачного развёртывания или реальных AI-вызовов. Отсутствие AI не отменяет необходимость дальнейшего авторского наполнения и исследования источников. Издание 8 класса 2020 года сохранено отдельно от записи 2018; спорные 172/174 страницы части 2 за 10 класс не разрешены. Нормативная актуальность полного перечня не подтверждена.

Фактическая матрица и ограничения: [TEXTBOOK_COVERAGE.md](TEXTBOOK_COVERAGE.md), `data/curriculum/factory-coverage.json`. Материалы pending review. Никаких push/merge/deploy не выполнялось.

---

## Новое продолжение: TIL Adaptive Curriculum Engine · 20.10.2026

Реализованы отдельные модули реестра, parser/mapper, графа, модели знаний, маршрута, генератора/валидатора, практики, кеша, версий и очереди. Полная архитектура, схемы, алгоритмы, воспроизводимые команды, исследовательский протокол и матрица 12 сценариев — [CURRICULUM_ENGINE.md](CURRICULUM_ENGINE.md).

### Реальное изменение продукта

- На странице образования встроен работающий без ИИ граф опор с короткой детерминированной практикой, сохранением ошибок и общих навыков при смене книги. Школьная позиция остаётся отдельной.
- Проверенная структура издания никогда не заменяется выдуманной: production manifest пока пуст. Модули поддерживают partial/full-year, но **0 реальных проверенных полных TOC** и **0 опубликованных годовых книжных маршрутов**.
- AI получает только серверно восстановленный контекст из immutable публикации; ученику нельзя подставить собственные «официальные цели» в запрос. Base-контент не содержит личных gaps/ответов/имён. Personal-вариант есть в библиотечном контракте, но отдельный HTTP/UI генератор персональных упражнений пока не подключён.
- Новая миграция 004: публикации, долговечная очередь, leases, общие материалы, RLS, service-only paid operations, отдельная human-review RPC и audit. 30 jobs/сутки глобально, 5/учителя; 60 claims/сутки включая retries/backlog; 2 активных lease, 2 попытки/job. Ничего не применялось в облаке.
- Новый Edge `curriculum-lesson` использует существующий явно настроенный Kazakh AI adapter; генерация выключена по умолчанию. JSON проходит техническую проверку; AI не может присвоить методический/возрастной approval. Долларовый биллинг/доказанная семантическая и возрастная корректность не заявляются.
- Memory/browser/SQL cache с SHA-256 полного контекста; повторное использование без второго вызова; opt-in prefetch максимум двух в composition service, не автоматическая массовая генерация.
- Локальный permission-gated импорт HTML/JSON/CSV/PDF/DOCX, staging hash, явный column mapping, экспорт JSON Schema. OCR предусмотрен с внешними инструментами, но не исполнен: нет tesseract/pdftoppm.
- Исследовательский скрипт агрегирует только поданные наблюдаемые журналы linear/ai-only/til-hybrid. Реальной модели, учебного пилота и сравнительных результатов нет.

### Точное покрытие

Каталог остаётся **91 запись изданий/направлений** (65 KK / 26 RU), не заверенный исчерпывающий реестр всех допущенных книг. Предыдущие 13 разделов программы, 8 целей, 1 авторский черновик сохранены. **0 методически принятых уроков**, **0 новых реально сгенерированных AI уроков**. Новый авторский pending-граф: **5 узлов, 4 зависимости**; банк: **4 коротких задания**. Методическая и языковая вычитка не выполнены. **0 новых verified книжных тем**, полнота других языков обучения остаётся открытой.

Контрактный полный pipeline проверяется на **синтетических** fixture-данных, не на реальном подтверждённом оглавлении. Это не приёмка всего запроса на школьных источниках. Нет облачной синхронизации модели знаний, фонового worker scheduler, продакшен-пилота, полной KK/EN локализации нового экрана или активного автоматического обновления всех источников.

### Проверки текущего этапа

Итоговый прогон: **100/100 unit/integration** (включая 23 engine/contract и 8 новых PostgreSQL/RLS/queue тестов), **44/44 Chromium E2E** (включая 9 engine/mobile/accessibility), **5/5 Python importer tests** (HTML/JSON/CSV/DOCX/PDF, staging→normalized pending). Root и `/Kazakh-learn` static builds, TypeScript, JSON Schema/publication validation, Deno check нового Edge — успешно. Первый новый axe-тест выявил race до появления DOM; ожидание видимого региона исправлено, полный прогон после исправления успешен.

OCR не исполнялся; реальных AI/API, Supabase Auth/Edge/queue cloud и учебного эксперимента не было. Ранее 69 unit/integration и 35 browser относятся к предыдущему этапу.

Ничего не отправлено в GitHub, не merged и не deployed.

---


> Более новый срез каталога и свободной траектории: [CATALOGUE_TRAJECTORY_REPORT.md](CATALOGUE_TRAJECTORY_REPORT.md). В нём 91 запись метаданных, 0 полных TOC, 69 unit/integration и 35 браузерных тестов. Число 9 книг ниже относится к прежнему этапу.

## Продолжение от 20.10.2026 — актуальный статус

Изменения внесены в текущую ветку без push/merge/deploy. Это **реальная реализация нескольких следующих модулей, но не закрытие всех 22 разделов запроса**. Недостающие вещи ниже отделены от внешних зависимостей: не все ограничения объясняются отсутствием ключей.

### Что добавлено

| Функция | Реализация / файлы | Проверено | Ограничение |
|---|---|---|---|
| Источники/пилот 11 | `src/data/education/*.json`, CSV, `Curriculum.tsx`, `scripts/validate-curriculum.mjs` | Связи/ID/исходные тексты; браузерный путь и 7 ширин | 9 книг всего (3 для 11), 8 целей, 13 тем, 1 урок. Не полный каталог/курс; будущая ноябрьская редакция не считается действующей |
| Культурный оригинальный урок | Жетісу, словарь, есімше, 4 навыка, rubric/revision, 45-мин ҚМЖ | JSON и отображение | Pending review, без аудиозаписи и учительской подписи |
| Классы | `Classroom.tsx`, миграция 003 | SQL права/членство/изоляция | UI на настоящем backend ещё не тестировался; QR содержит код, не deep link; нет удаления отдельного участника |
| Задания | 7 типов, whole/subset, instructions/rubric/due, серверные статусы, drafts/submit/review/revision/resubmit/history/archive | SQL полный цикл, stale version, outsider/member проверки | Все типы имеют текстовый ответ. Нет аудио/Storage, AI recommendations или отдельного gradebook. Due отображается, поздняя сдача разрешена; официальных оценок нет |
| Private Realtime | Миграция 002, server triggers invalidation; Live перечитывает RPC, coalesces события, восстановление при reconnect/online/visibility; disconnected fallback 30с | SQL policy/trigger test с транспортной заглушкой | WebSocket и managed Supabase не запускались; нет полной multi-context/expiry/load приёмки |
| Presentation | Отдельная ветвь UI 16:9 без teacher-control/форм ответа | TypeScript/build | Не проверено на физической доске; отдельный control экран нужен для управления; полный культурный storyboard/аудио/агрегаты не сделаны |
| Собственный AI adapter | `_shared/kazakh-ai.mjs`, Edge generate-lesson; только явные KAZAKH_AI_* | 16 fixture/scenario tests, Deno | Нет вызова реальной модели. REST имеет документированный контракт, streaming=false. 9 контрактов не равны 9 готовым UI |
| Benchmark | 104 оригинальных кейса / 13 категорий; CLI реальные запросы с opt-in, JSON/CSV/HTML фактических ответов | Валидация набора | Источники эталонов частично пусты; экспертная валидация pending, качества/побед не заявляем; нет comparison dashboard |
| Setup/диагностика | QUICK_SETUP, doctor, preferred publishable key, CI data validation | doctor без вывода значений, build | Docker не найден; CLI init/reset и cloud setup не выполнены, seeds Auth отсутствуют |
| Доступность | Усилены ink3/plum контрасты после обнаруженного axe fail | Повторный прогон 27/27 E2E | Автоматические проверки не заменяют ручную доступность |

### Классификация требований 1–22 после повторного аудита

- **1:** аудит выполнен, матрица здесь; внешняя приёмка отдельно.
- **2–5:** частично: источники/данные/скрипт/пилот; полный каталог 1–11, полный импорт/дедуп из официальных DOCX и все цели отсутствуют. Нужна независимая работа, не только credentials.
- **6:** частично: исходный культурный урок/маршрут; не вся школьная и teacher/board среда.
- **7–8:** серверный текстовый цикл и UI реализованы; SQL протестирован, UI/backend соединение не принято; файлы/аудио/рекомендации/управление отдельным членством отсутствуют.
- **9–10:** private transport код реализован; реальные много-клиентские проверки не выполнены; Presentation частичный.
- **11–12:** миграции/роли/Auth основа есть; Docker/чистый Supabase/Google/Storage/ongoing sync/seed/полные privacy процессы не завершены. Юридическая и owner-настройка обязательны.
- **13–14:** адаптер + 9 контрактов + 104 кейса/runner есть; реальная модель, все UI, reference/expert verification и сравнительная визуализация не приняты.
- **15:** новые Curriculum/Classroom подписи KK/RU/EN, но старый School/Live/Studio всё ещё частично KK→RU fallback, technical English остаётся. Полной локализации и missing-key tests нет.
- **16:** данные не выдают самостоятельного одобрения; полный методический workflow не реализован. Studio reviewed не является независимой аттестацией.
- **17:** основа прежнего editorial дизайна сохранена, contrast исправлен; новые cloud UI требуют ручной дизайнерской/мобильной приёмки на реальных данных.
- **18:** локальная регрессия расширена; cloud multi-browser не выполнен.
- **19:** доступен честный локальный сценарий и скрипты 3/5/10 минут; connected showcase/AI/seeded analytics отсутствуют.
- **20:** реальные команды/setup/secret-safe doctor документированы; некоторые operator workflows не выполнены и явно помечены.
- **21–22:** документация/матрица обновлены; финальная приёмка всего продукта не заявлена.

### Реально выполненные проверки этой итерации

- `npm test`: **60/60**, включая 18 SQL и 16 AI transport/scenario tests.
- `npm run test:e2e:sandbox`: **27/27**, Chromium, 7 ширин (320–1440), 2 axe сценария. Первоначальный прогон дал 19/20 из-за contrast; исправлено в CSS, повторный полный прогон прошёл.
- Корневая сборка и `BASE_PATH=/Kazakh-learn npm run build`: успешны, static export сохранён.
- `npm run lint`: прошёл; Deno check обеих Edge функций прошёл.
- `validate:curriculum`, `export:curriculum`, `benchmark:validate`: прошли. Benchmark **не запускал модель**.
- `doctor`: публичный URL/ключ и AI не заданы; networkTested=false. Docker не обнаружен.

### Что требуется от владельца, а что ещё от реализации

**Owner:** одобренный сервер/место хранения, public URL/key, реальные синтетические аккаунты и teacher role, SMTP/Google, own AI endpoint/protocol/model/server secret, независимые педагог/носитель/юрист. Секреты вводить через server environment/manager, не чат.

**Незавершённая реализация независимо от owner:** полный каталог/цели/курс, импорт DOCX, полноценные audio/material Storage, continuous sync, полный review workflow, полная локализация, эталонные источники benchmark/экспертный импорт/сравнения, Auth seed, развитая board-storyboard и дополнительные браузерные тесты. Не выдаём этот этап за завершённую экосистему.

Подробнее: [QUICK_SETUP](QUICK_SETUP.md), [CURRICULUM_SOURCES](CURRICULUM_SOURCES.md), [CURRICULUM_COVERAGE](CURRICULUM_COVERAGE.md), [AI_INTEGRATION](AI_INTEGRATION.md), [AI_BENCHMARK](AI_BENCHMARK.md), [METHODOLOGY_REVIEW](METHODOLOGY_REVIEW.md), [PRIVACY_PILOT](PRIVACY_PILOT.md), [COMPETITION_DEMO](COMPETITION_DEMO.md), [ACCEPTANCE_CHECKLIST](ACCEPTANCE_CHECKLIST.md).

---

## Архив: отчёт предыдущего фундамента (не текущая приёмка новых функций)

## Статус

Ветка `arena/dbfc81db-kazakh-learn`. Реализован и проверен рабочий фундамент модернизации с локальными образовательными инструментами и кодом облачного пилота. **Это не полная готовность всей школьной экосистемы из технического задания.** Production-сайт не обновлялся, merge и push не выполнялись.

## Работает в локальном preview

- Новая главная, направления Explore / Education / Teacher Studio, авторская композиция Алатау, единая спокойная дизайн-система.
- Удалены игровые панели, XP, жизни, серии посещений, игровая дорожка и наградные результаты. Barys сохранён в редком брендовом использовании.
- Существующие 12 уроков, 94 шага, 62 словарные единицы, 3 истории и учебные инструменты сохранены.
- Оценивание по событиям: первая попытка, отдельные пары сопоставления, пропуски, неоцениваемое ознакомление, защита от повторных событий, отсутствие данных вместо фиктивных 100%.
- Перевод-подсказка: показывать / скрывать / по запросу. Транслитерация отдельно. Обязательные инструкции задания не скрываются.
- Личный словарь отделён от истории и SRS. Автосохранение управляется пользователем; есть ручное добавление слов и фраз курса, удаление, источник, отметка сложности.
- Практика связана с реальной историей и зафиксирована на время сессии. Текущий ввод и упражнения восстанавливаются при перезагрузке той же вкладки.
- Миграция `til-state-v1` без удаления исходной истории. Отдельное подтверждаемое удаление всех локальных данных устройства.
- Школьный планировщик: класс, язык обучения, предмет, четверть, ручной учебник/тема, четыре навыка и сохранение ответов.
- Teacher Studio: создание/редактирование блоков, порядок, ответы, объяснения/критерии, версии, библиотека, JSON, TXT, предпросмотр общим движком.
- Дополнено объяснение множественного числа; исправлено смешение `сіз` и `сіздер`.

## Реализовано в коде, требует настройки и внешней приёмки

- Supabase Auth: Google/email, подтверждение, восстановление пароля, сессия, выход.
- Однократный перенос гостевого снимка и восстановление. **Постоянная автоматическая синхронизация пока не реализована.**
- Серверно подтверждаемая роль преподавателя, RLS, приватные ответы и серверное оценивание.
- Комнаты, реальные QR/коды, доска, управление состояниями и заданиями, приём ответов и агрегированный CSV. Транспорт пилота — **серверный опрос каждые 2,5 секунды, не WebSocket Realtime**.
- Edge-функции генерации структурированного ИИ-черновика и удаления аккаунта. Секреты только на сервере, роли/лимиты/валидация.

Без Supabase соответствующие функции честно показывают недоступность — фиктивного backend нет. Код SQL проверен на встроенном PostgreSQL, но реальный Supabase, Google, AI API и два физических устройства не проверялись.

## Проверки

- **36/36** unit/integration/database-тестов.
- **19/19** E2E Chromium; ширины **320 / 375 / 390 / 430 / 768 / 1024 / 1440**.
- Две автоматические проверки axe: главная и экран урока.
- TypeScript и обе статические сборки: корень и `/Kazakh-learn`.
- HTTP-проверка subpath: страница и 10 ссылок на ресурсы — 200.
- Deno typecheck обеих Edge-функций.
- `npm audit`: **0 зарегистрированных уязвимостей** на момент проверки.
- Скриншоты desktop/mobile главной просмотрены.

Это не проверка iOS Safari, всех требований WCAG или реальных Core Web Vitals.

## Что ещё необходимо

1. Проверенный официальный каталог учебников и реальная школьная программа; полноценного курса 1–11 классов и проверенного 11-классного пилота пока нет.
2. Полный интерфейс классов, приглашений, назначений, асинхронных заданий и индивидуальных отчётов. Сейчас есть SQL-основание прав классов, не весь продуктовый сценарий.
3. Приёмка облачных интеграций в тестовом проекте; переход на Supabase Realtime при необходимости.
4. PDF/DOCX/OCR, приватное хранение документов, расширенное версионирование и перегенерация отдельных блоков.
5. Полная казахская локализация и квалифицированная методическая проверка содержания. Сейчас KK частичная и помечена как редакционная версия.
6. Полный культурный каталог, справочник грамматики, курс всего алфавита, собственные записи носителей.
7. Реальные мобильные устройства, accessibility-аудит, нагрузочная проверка, правовая оценка работы с несовершеннолетними в Казахстане.

## Документы и подключение

- [Аудит](AUDIT.md)
- [Архитектура и дизайн-система](ARCHITECTURE.md)
- [Supabase, AI и ручной деплой](DEPLOYMENT.md)
- [Учебный контент](CURRICULUM.md)
- [Безопасность](SECURITY.md)
- [Тесты и облачная приёмка](TESTING.md)
- [Статусы и дорожная карта](ROADMAP.md)

Публикация переведена на ручной owner-approved workflow из main. Проверка ветки не публикует production. Следующий шаг — ваша оценка preview и затем отдельная приёмка подключённого тестового Supabase, не автоматический запуск в школах.
