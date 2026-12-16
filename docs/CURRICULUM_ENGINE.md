# Workflow/provenance delta — 2026-10-20

100original school lessons/1260tasks unchanged. The9section/36heading Mektep9language2019 sourceTOC is metadata, pending independent review, separate from verified publication manifests. UI optionally reuses matching original skill support and never labels it the textbook topic or gives completion for viewing metadata. Book catalogue selection now restores separately from school position/mastery.

Server-review migrations0006–0010 distinguish Draft/PendingReview/ChangesRequested/Approved/Published and independent roles. Generated-cache legacy review is now methodist/admin-only with author exclusion and explicit decision. Cache review is not curricular publication. Source imports and local teacher copies never mark human approval automatically. PGlite integration checks are not real Supabase delivery/auth evidence.

---

# Latest local content delta — 2026-10-20

100 factory specs/100 distinct passages/1260 prompt-answer-distinct tasks.77 supplemental packs add seven original lessons for each grade1–11;106 compact foundations remain separate. Origin `teacher` denotes original authoring, not verified teacher identity or approval. Editorial quarters are not official programme alignment.100 structural validations do not close human semantic/linguistic/methodical review.1106 legacy records are regression-hash preserved. `original-lessons.test.ts` and `original-courses.spec.ts` check content/provenance/direct launch/restoration. No new model or cloud call.

---

> Current population supersedes the historical small-graph counts below: **106 shared foundation units,1106 school exercises,23 passage lessons**. Twelve original Explore cultural modules now reuse the shared vocabulary/assessment/session/SRS engine with36new vocabulary records; they remain editorial modules, not100full lessons or verified book routes. School catalogue/programme coverage is still incomplete; zero complete verified TOCs/publication manifests. See `IMPLEMENTATION_REPORT.md` and the working readiness registry. Cultural lessons resolve through `lessonById` but are intentionally not appended to the mandatory sequential `LESSONS` path. Personal writing is ungraded; audio-free reading never creates listening credit.

# TIL Adaptive Curriculum Engine

Технический срез: **20.10.2026**. Реализованный гибридный движок, а не заявление о полном школьном контенте или о проведённых экспериментах.

## 1. Границы достоверности

- Реестр: прежние **91 записи изданий/направлений** из июльской редакции №216, не 91 уникальная физическая книга и не заверенный полный актуальный реестр. См. [отчёт каталога](CATALOGUE_TRAJECTORY_REPORT.md).
- **0 опубликованных проверенных книжных структур** (`data/curriculum/publications.json` намеренно пуст); **0 подтверждённых полных оглавлений**, **0 структурированных книжных тем**, **0 методически принятых уроков**.
- Прежние 13 разделов программы №399, 8 целей и один авторский черновик сохраняются отдельно. Раздел программы не превращается автоматически в тему определённого учебника.
- Новый оригинальный граф: **5 узлов / 4 зависимости**, экспертная проверка **pending**. Новый банк: **4 коротких задания**, не четыре урока. Не утверждается их соответствие произвольному классу или теме №25.
- Собственная Kazakh-Native модель не обучалась и не вызывалась в этом изменении. Подключается только явно настроенный серверный адаптер проекта. Архитектура не доказывает качество казахского языка модели.
- Полнота каталога остальных языков обучения и автоматическая актуализация официального перечня остаются открытыми. Новый импортёр не означает, что все источники уже обработаны.

## 2. Архитектура и границы модулей

```mermaid
flowchart TD
  Source[Легальный локальный HTML / JSON / CSV / PDF / DOCX] --> Extract[Permission-gated extractor + optional OCR]
  Extract --> Stage[Untrusted staging + source hash]
  Stage --> Parse[Deterministic column mapping / schema parser]
  Parse --> Human[Человек: сверка источника, целей, издания, прав]
  Human --> Versions[Immutable curriculum publication]
  Registry[Textbook Registry] --> Mapper[Curriculum Mapper]
  Versions --> Mapper
  Graph[Knowledge Graph] --> Path[Learning Path Generator]
  Model[Student Knowledge Model] --> Path
  Mapper --> Path
  Path --> Context[Verified minimal AI context]
  Context --> Cache[Versioned base content cache]
  Cache --> Queue[Bounded durable queue + leased worker]
  Queue --> AI[Kazakh-Native AI server adapter]
  AI --> Validator[Technical Content Validator]
  Validator --> Draft[Pending methodology / age review]
  Draft --> Teacher[Explicit human review + audit]
  Teacher --> Reuse[Reusable base lesson]
  Model --> Practice[Adaptive Practice Engine]
  Graph --> Practice
```

Чистые модули находятся в `supabase/functions/_shared/curriculum/` и переэкспортируются через `src/modules/curriculum-engine/index.ts`. Это одна реализация алгоритмов для frontend, Edge и тестов, а не три расходящиеся копии. Серверные секреты и транспорт провайдера **не входят** в общий модуль.

| Модуль | Файл / ответственность |
|---|---|
| Textbook Registry | `registry.ts`: стабильные ID, поиск, разделение изданий |
| Curriculum Parser | `parser.ts`: строгая схема, уникальность, связи, проверка статуса публикации; годовая/частичная группировка |
| Curriculum Mapper | `mapper.ts`: только подтверждённые цели конкретного издания и класса в AI-контекст |
| Knowledge Graph | `graph.ts`: DFS, топологический порядок, required/recommended, проверка циклов обоих видов |
| Student Knowledge Model | `knowledge.ts`: независимые попытки, ошибки, состояния, давность, устойчивость |
| Learning Path Generator | `path.ts`: старт с выбранного номера, диагностика, связанные ранние темы, три последующие |
| AI Lesson Generator | `generator.ts`: оригинальный JSON-черновик через внедрённый транспорт |
| Content Validator | `validator.ts`: техническая целостность, совпадение контекста, навыки, ответы, сложность, источники |
| Adaptive Practice | `practice.ts`: ранжирование коротких упражнений по ошибкам, интервалам, опорам и рекомендациям |
| Content Cache | `cache.ts`, `browser-cache.ts`, таблица `curriculum_content` |
| Curriculum Version Manager | `version.ts` + SQL immutable-trigger: одна версия не перезаписывается |
| Composition root | `src/modules/curriculum-engine/engine.ts`: полный pipeline, cache-before-budget, opt-in prefetch |
| Generation Queue | `queue.ts` для одного процесса; SQL migration004 — координация Edge workers |

`EngineWorkspace.tsx` встроен в существующую страницу образования под свободной школьной позицией. Он не содержит алгоритмов построения графа/маршрута. Новый экран пока русскоязычный; KK/EN локализация не завершена.

## 3. Схемы данных

Машиночитаемые JSON Schema:

- `data/curriculum/curriculum.schema.json`;
- `data/curriculum/context.schema.json`;
- `data/curriculum/lesson.schema.json`.

Источник схем — `schema.ts`; `npm run engine:schemas` воспроизводит JSON Schema.

### Curriculum

`schemaVersion, id, version, bookId, bookEdition, coverage, source, topics[], objectives[], review`.

`coverage` — `partial` или `full-year`; само присутствие четвертей не означает полный год. `review` — pending либо human-approved с reviewer и датой. Это аттестация оператора/человека, не поле, которое разрешено прислать ИИ.

Тема содержит все основные поля: `id, bookId, number, title, quarter, section, part, pages, objectiveIds, grammar, categories, skills, difficulty, required, recommended, related, source, status, contentVersion`.

- Страницы и четверть допускают `null`, если не доказаны.
- Номер уникален **внутри издания**. При импорте источников с повторяющейся нумерацией по частям оператор обязан установить однозначный ключ/нумерацию и сохранить печатный locator; такие документы нельзя автоматически объявить готовыми к выбору «№25».
- Source содержит HTTPS URL, locator, дату проверки и основание прав; доступность URL не лицензия.
- Цели содержат исходную формулировку, класс, предмет, источник и статус. Mapper отвергает несовпадающие класс/предмет и не подтверждённые цели.
- `full-year` и подтверждение связи темы с целью требуют человеческой сверки. Нынешний парсер не доказывает семантическую правильность этих заявлений.

### Progress ≠ school position

- `til-trajectory-v1`: выбранная книга, четверть, текущая тема, история позиций, прежние самоотчёты. Не удалён и не мигрирован разрушительно.
- `til-engine-knowledge-v1`: попытки по общим навыкам, ранее изученные опоры, рекомендации повторения. Не содержит книги как ключа владения навыком.
- Смена учебника не стирает навыки. Изменение школьной темы не создаёт успешных попыток.
- Нынешнее хранение знаний локальное, не доказательство для школьной аттестации. Подделка localStorage не должна давать серверных прав. Облачная синхронизация модели знаний ещё не реализована.

## 4. Алгоритм маршрута

1. Найти книгу по ID и **точную неизменяемую версию** Curriculum.
2. Найти тему по её номеру в этом издании, а не в общей программе.
3. При отсутствии подтверждения вернуть `topic-unverified` / `review-pending`; не подставлять похожий учебник.
4. Вычислить транзитивное замыкание required-опор в топологическом порядке. Unknown и Previously Studied предложить для необязательной диагностики.
5. Developing / Needs Review вернуть как рекомендации с причиной, навыком и ID соответствующих ранних тем этого же учебника.
6. Текущая тема остаётся доступной (`unlocked: true`). Более ранние не засчитываются автоматически.
7. Вернуть до трёх последующих подтверждённых тем. Генерация всего года не запускается.

DFS работает за O(V + E) для посещённого подграфа, сортировка тем — O(T log T). Required и recommended циклы отвергаются. В текущем генераторе маршрута диагностика строится по required; recommended доступны в графовом API, но не должны выдаваться за обязательные условия.

## 5. Модель знаний и персональная практика

Попытка: `id, assessmentId, skillId, at, correct, difficulty, errorType, independent`.

- Событие idempotent по ID.
- Повторы одного assessment не становятся независимыми подтверждениями: для показателя независимости берётся первый результат этого assessment.
- Assisted attempts не создают mastery.
- **Unknown**: нет независимых данных и самоотчёта.
- **Previously Studied**: самоотчёт, не доказанное освоение.
- **Developing**: есть данные, но ещё недостаточно устойчивости.
- **Needs Review**: последняя независимая ошибка, истёкший интервал либо рекомендация учителя.
- **Demonstrated Mastery**: минимум три независимых верных попытки, последние три верные, минимум два дня между успешными демонстрациями, хотя бы одна сложность ≥3.

Эти пороги — прозрачная **невалидированная пилотная эвристика**, не психометрическая шкала. Последние пять независимых assessment используются для устойчивости. Интервалы: 1 / 3 / 14 дней. При недостаточной вариативности текущих четырёх заданий интерфейс не может получить mastery по каждому навыку — это намеренно, а не основание выдавать один ответ за освоение.

Приоритет практики = 100 за teacher-review + 40 за ошибки + 20 за наступившее повторение + 10 за связь с текущей опорой. Возвращается максимум три опоры, только если в банке есть конкретное задание. Unknown не обозначается как пробел. Практика на одно правило не требует повторять урок целиком.

Сейчас UI позволяет выбрать опору вручную и использует оригинальный банк; автоматические связи с книжными темами будут действовать только после публикации соответствующего проверенного Curriculum. Учительские рекомендации поддержаны моделью, но не подключены к облачному кабинету класса.

## 6. AI-контекст, урок и валидация

Контекст строит Mapper: издание/версия, класс/предмет, точная тема, подтверждённые цели, грамматика, сложность, виды навыков, культура, язык объяснений, модель и версия промпта, допустимые источники. Для base-варианта **gaps/knownSkills всегда пусты**: персонализация не загрязняет общий кеш.

`variant: personal` и списки gap/skill поддержаны контрактом и библиотекой; безопасный HTTP endpoint пока принимает **только базовые запросы**. Персональный генеративный endpoint ещё не реализован. Не передаются имена, почты, контакты, исходные ответы или user ID. `requested_by` хранится только в серверной очереди для доступа/лимитов и не попадает в prompt.

Контракт урока требует вступление, цели, теорию, грамматику, словарь, ≥2 примеров, сценарий тыңдалым, четыре навыка + грамматику + смешанное задание, ответы, объяснения, критерии, дополнительную практику. `audioUrl` строго null: сценарий для чтения человеком не выдаётся за запись.

Технический валидатор проверяет точные topic/version/objective IDs/title, требуемые навыки, непустые поля, уникальные task IDs и варианты (Unicode/пробелы/регистр), наличие ответа в вариантах, последовательность сложности, верхнюю границу сложности, allowlist source URLs, запрет самостоятельной human-approval и ограниченный safety flag.

**Не доказаны автоматически:** языковая/фактическая правильность, семантическое соответствие всей теории теме, реальная возрастная уместность, методическое качество и качество культурных формулировок. `ageReview: pending` и `methodologyStatus: pending-review` обязательны. Простая техническая проверка не является проверкой преподавателем.

## 7. Кеширование, версии и расходы

SHA-256 от канонического **всего контекста**, включая издание/версию программы, цели, язык, difficulty, model, promptVersion и вариант. Меняются цели/источник/промпт — меняется ключ. Student ID в ключ не нужен. Один базовый материал повторно используется другим пользователем с тем же контекстом.

- MemoryContentCache — тесты/один процесс.
- BrowserContentCache — до 10 базовых материалов, ≤200k символов каждый; валидация при чтении. Персональные контексты не сохраняются в этот общий кеш. UI сохраняет только материал, который сервер вернул с human-approved; локальная копия всегда явно обозначена и не заменяет актуальный статус на сервере.
- PostgreSQL `curriculum_content` — долговечный общий кеш, draft не виден ученикам по RLS. Повторное чтение проходит валидатор.
- CurriculumVersionManager отвергает перезапись версии; SQL trigger также запрещает UPDATE/DELETE опубликованной версии.
- `GenerationQueue` объединяет одинаковые pending-ключи, ограничивает конкурентность, очередь и количество работ; `prefetch` максимум двух и только с opt-in `consentToSpend`. В UI автоматический prefetch выключен.
- SQL: 30 новых jobs / скользящие сутки глобально, 5 / учителя; **60 фактических claims / сутки глобально**, включая retries/backlog; максимум 2 активных lease, 90 секунд lease, максимум 2 попытки одного job. AI max output 6000 tokens на попытку; транспорт ограничивает input/timeout.
- Точные денежные затраты зависят от модели и тарифа: долларового ceiling/биллинга нет, утверждается только ограничение количества/размера вызовов. Лимиты требуют дальнейшего нагрузочного тестирования.
- Retry только для транспортных/провайдерских сбоев, не для невалидного контента. Нет бесконечного повторения после краша. Нельзя гарантировать exactly-once биллинг при падении после ответа провайдера: вторая попытка может быть оплачена повторно, но общий бюджет claims учитывает её.
- Durable queue исполняется оппортунистически при запросе endpoint. Это **не развёрнутый фоновый daemon/cron**: без новых запросов очередь сама не движется. Worker scheduler не подключён.

## 8. Серверная безопасность и подключение

`supabase/functions/curriculum-lesson/index.ts`:

1. CORS/method/размер, реальная Auth-сессия.
2. Клиент присылает **только** curriculum ID, version, topic ID, язык, не текст целей/книги и не prompt.
3. Сервер читает trusted `curriculum_publications`, проверяет схему, реестр книги и mapper; текущую программу не присылает ИИ.
4. При наличии разрешённого кеша возвращает его. Ученик получает только human-approved материалы; преподаватель может получить draft.
5. Только verified teacher и включённый `CURRICULUM_GENERATION_ENABLED=true` могут ставить платный job. По умолчанию выключено.
6. Service-only RPC атомарно резервируют job/lease и проверяют бюджет. Перед вызовом контекст ещё раз строится из публикации и сверяется по ключу.
7. Валидный материал сохраняется как pending-review. Только отдельная явная teacher RPC `review_curriculum_content` меняет серверный статус и пишет audit. AI не имеет такой capability.

Новая миграция: `202610200004_curriculum_engine.sql`. Образовательная публикация, job, кеш, попытки генерации и review audit разделены. RLS и EXECUTE права проверены в embedded PostgreSQL, **не в реальном Supabase**.

Оператору после owner review: применить миграцию, сверить и опубликовать Curriculum в статический manifest и серверную таблицу **одной версии**, настроить прежние `KAZAKH_AI_*` и разрешённые origins, затем явно включить генерацию. Service key только Edge environment. **В этом изменении ничего не применялось и не развёртывалось.**

При отсутствии AI: каталог, ручная школьная позиция, история, граф, практика и рекомендации остаются доступны; уже сохранённые локальные материалы читаются после загрузки приложения. Это не обещание PWA с полностью офлайн-запуском: service worker не добавлен. Проверенный годовой маршрут без AI работает только для опубликованной структуры; при 0 таких структур UI честно показывает отсутствие данных.

## 9. Импорт и воспроизводимые сценарии

### Разрешённый локальный документ → staging

```sh
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements-curriculum.txt
.venv/bin/python scripts/import-curriculum.py /path/to/permitted.csv \
  --source https://publisher.example/permitted-metadata \
  --permission metadata-processing-permitted --output .cache/catalogue/stage.json
```

URL выше — **шаблон**, не реальный источник книги. Для настоящего импорта укажите реальный источник и основание разрешения. Команда работает с уже полученным локальным файлом; не скачивает страницу и не обходит ограничения. Разрешительный флаг — декларация оператора, не юридическая проверка лицензии.

- HTML: таблицы, без исполнения JS.
- JSON/CSV: строки и метаданные; внешние review/status поля удаляются.
- DOCX: локальный ZIP/XML без macros; ограничение распакованного размера.
- PDF: pypdf; зашифрованные документы отклоняются без обхода; до 500 страниц, до 20 MB.
- Скан: `--ocr`, локальные `pdftoppm`, `tesseract`, пакеты `kaz+rus`, до 30 страниц и таймауты. Эти бинарники в среде **не установлены**, ветка OCR не была исполнена. Ошибка сообщает о необходимости инструментов, не выдумывает текст.
- Сохраняются только короткие numbered-heading candidates, строки метаданных, source и hash, а не полные PDF/главы. Для JSON/CSV оператор отвечает за то, что файл действительно содержит метаданные.

### Staging → нормализованный pending Curriculum

```sh
node --experimental-strip-types scripts/map-curriculum.mjs \
  .cache/catalogue/stage.json .cache/catalogue/mapping.json .cache/catalogue/pending.json
npm run engine:validate -- --input=.cache/catalogue/pending.json
```

Mapping задаёт `id, version, bookId, bookEdition, locator, checkedAt, section, skills, difficulty, columns:{number,title,page?}`, при необходимости part/quarter и отдельный справочник целей. Для HTML columns — индексы ячеек плюс skipRows; для JSON/CSV — имена полей. Неподтверждённые темы всегда pending, цели extracted, coverage partial. Сопоставление формулировок ИИ пока не подключено; нет автоматического утверждения/допуска.

Обновление официального перечня остаётся `catalogue:check -- --network` + ручная сверка, не фоновая подписка. Предыдущая сетевая проверка среды завершилась fetch failed; в текущем изменении массовый сетевой сбор не объявляется выполненным.

### Безопасный исполняемый пример полного pipeline

```sh
npm test -- src/modules/curriculum-engine/engine.test.ts
npm test -- src/modules/curriculum-engine/database.test.ts
.venv/bin/python scripts/test-curriculum-import.py
npm run engine:schemas
npm run test:e2e:sandbox -- tests/e2e/curriculum-engine.spec.ts
```

`fixtures.test-data.ts` — явно **синтетический контрактный набор**, не реальный учебник, не реальная человеческая приёмка и не результат AI. Он не импортируется приложением. Интеграционный тест проходит registry → версия → тема25 → граф → подтверждённый *в рамках фикстуры* context → тестовый AI transport → validator → shared cache → reuse → opt-in prefetch. Живая приёмка на официальном учебнике остаётся незавершённой.

## 10. Исследовательский протокол — без вымышленных результатов

Сравнение трёх условий: linear / ai-only / til-hybrid. Для ai-only использовать модельный черновик только в исследовательской среде, не как утверждённую программу школьника. Общие темы, возраст, исходный уровень, источники, время подготовки и слепая рубрика рецензента должны совпадать. Для образовательных исходов — согласия, минимизация данных, пред-/пост-тест и отложенный тест; распределение групп и анализ заранее зафиксировать. Не делать причинных выводов из удобной выборки или скорости API.

Наблюдаемые поля JSONL: `observed:true, runId, at, mode, reviewer, datasetVersion, expectedObjectives[], coveredObjectives[], latencyMs, preparationMs, costUsd, reviewedItems, errorItems, practiceItems, relevantPracticeItems`. IDs участников/имена не нужны.

```sh
node scripts/evaluate-curriculum-engine.mjs observed-runs.jsonl .cache/research-report.json
```

Скрипт считает объективное покрытие (по IDs, не семантическая гарантия), долю ошибок по человеческой рубрике, релевантность, время и стоимость из **введённых реальных наблюдений**. Он проверяет базовую целостность, но не может доказать подлинность журнала. Пустые группы дают null, а не нулевую ошибку/успех. Стоимость должна браться из фактического учёта провайдера/оператора. Скрипт не запускает модель, не оценивает результаты учеников и не создаёт метрики сам.

**Фактических сравнительных экспериментов и образовательного пилота пока нет.** Нет опубликованных улучшений успеваемости, скорости или стоимости.

## 11. Статус 12 сценариев приёмки

| Сценарий | Статус |
|---|---|
| 1. Выбор поддерживаемой книги | Реальный каталог 91; стабильные ID; browser |
| 2. Годовая структура книги | Алгоритм/partial coverage/schema готовы; только синтетические тесты. **0 реальных опубликованных структур** |
| 3. Произвольная текущая тема | Реальный ручной старт и история; поиск точной проверенной книжной темы — алгоритм с fixture |
| 4. Необходимые опоры | DFS/cycle tests; оригинальный pending граф в UI; реальные книжные связи не подтверждены |
| 5. Подтверждённый контекст для AI | Mapper и серверная защита готовы; пока только fixture/не live |
| 6. Структурированный урок AI | Контракт и адаптер готовы, тестовый транспорт. **Реального вызова нет** |
| 7. Валидация | Технические тесты проходят; методическая и возрастная проверки pending |
| 8. Кеш | Memory/browser/SQL, тесты; production cache не развёрнут |
| 9. Повторное использование | Интеграционный тест без второго вызова; real-user acceptance не выполнена |
| 10. Ошибки → практика | Реальный детерминированный банк и browser; AI-варианты ещё не подключены |
| 11. Смена учебника без потери навыков | Модель и browser тест |
| 12. Без AI | Реальный UI/практика/история + cache tests; полный школьный маршрут ограничен отсутствующими проверенными данными |

Не выполненные источниковые/методические/облачные условия не маскируются успешными модульными тестами.

## 12. Выполненные проверки

- `npm test`: **100/100**, в том числе 23 engine/contract и 8 PostgreSQL/RLS/lease/budget tests.
- `npm run test:e2e:sandbox`: **44/44**, все 7 ширин, сохранение ошибок, смена книги без потери навыков, axe.
- `.venv/bin/python scripts/test-curriculum-import.py`: **5/5**, включая original PDF и staging→pending schema.
- `npm run engine:validate`: успешно; честно сообщает **0** published textbook structures.
- TypeScript, Deno check нового Edge, root и `/Kazakh-learn` static builds: успешно.
- OCR / реальный AI / облачная миграция / реальное школьное исследование: **не выполнены**, результаты не подменены фикстурами.

CLI-импорт неизвестных PDF/OCR следует запускать в изолированном контейнере с системным memory/CPU limit: ограничения размера/страниц и таймауты — не полноценная защита от всех декомпрессионных атак сторонних парсеров. В браузере и публичном Edge этот импортёр не исполняется.
