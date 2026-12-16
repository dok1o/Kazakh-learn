# Current methodological disposition — 2026-10-20

Technical workflow exists: version-bound Studio review, separate server methodist/admin permissions, comments, changes requested, immutable publications and self-approval prohibition. Local checked boxes do not confer teacher identity or independent approval.26embedded PostgreSQL tests exercise security/workflow contracts; managed Auth/RLS acceptance is pending. Historical absent-workflow statements below are superseded.

Existing content remains100factory lessons,1260tasks,106foundations and12culture routes; no artificial coverage growth. Structural validation and answer-uniqueness checks pass. These do not prove pedagogical adequacy, every distractor's linguistic correctness or full annual alignment. Independent native/methodological review remains required; no lesson is newly declared human-approved. All91source searches are accepted as completed searches, not complete bibliographic/TOC or annual coverage. Private imports remain private and visibly separate from confirmed program routes.

The existing110requirement registry separates local completion, cloud verification, external, human and legal gates. Independent human review is not a circular prerequisite for opening a synthetic test stand; it remains a prerequisite for human-verified/public-school claims. No new source-research pass or own-model benchmark calls were performed.

---

# Методическая рецензия: честный статус

Ни AI, ни разработчик не могут присвоить Teacher Approved / Teacher Verified без реальной проверки. Новые JSON-материалы имеют `teacherVerified:false`, урок — `pending-review`. Существующий Studio имеет только draft/reviewed, где reviewed — ручная декларация пользователя редактора, **не независимая аттестация материала**. Сервер дополнительно требует верифицированную роль учителя для Live; это проверка полномочий, не качества педагогики.

## Целевой процесс (ещё не весь реализован)

Draft → AI Generated (если применимо) → Pending Review → Changes Requested → Teacher Approved → Published. Возврат на доработку сохраняет версии. Публикация не должна происходить автоматически после AI. Полный серверный workflow материалов с комментариями/чеклистом/подписью рецензента пока отсутствует; этот документ не заменяет его.

## Пакет пилота для учителя

Открыть School → 11 класс → «Жетісуға жауапты саяхат». Исходники для передачи: `src/data/education/pilot-lesson.json`, `route-11.json`, `objectives.csv`, `textbooks.csv`, CURRICULUM_SOURCES.md. Это доступные файлы, не обещание пока отсутствующей кнопки PDF/DOCX. Browser Print можно использовать вручную, специальная печатная верстка не проверена.

Проверить:

- [ ] Предмет, язык обучения, класс/направление, актуальная редакция программы.
- [ ] Каждая цель и точный исходный текст; авторская привязка упражнения не выдана за нормативную.
- [ ] Грамматика/лексика/стилистика казахского языка и возрастная доступность.
- [ ] Отсутствие придуманных фактов, статистики, цитат и культурных стереотипов.
- [ ] Авторские права; ссылки не считаются лицензией на копирование.
- [ ] Четыре навыка, время, достижимый объём, задания и помощь ученику.
- [ ] Рубрика и обратная связь; отсутствие автоматической официальной оценки.
- [ ] Адаптация для разных потребностей, мобильного чтения/ввода.
- [ ] Сценарий реальной озвучки учителем / проверенная казахская запись.
- [ ] Комментарии и исправления отражены в новой версии.

Карточка рецензии должна содержать дату, реального ответственного рецензента (хранить с согласия), версию материала, замечания, решение. Пустой чеклист не означает одобрения. Сейчас все пункты ожидают внешней проверки.

## Воспроизводимый пакет независимой приёмки всего текущего содержания

`node --experimental-strip-types scripts/staging-review-pack.mjs` создаёт `deliverables/TIL-independent-review.zip` (генерируемый, не коммитится). Перед экспортом актуализировать factory обычными `curriculum:generate`/`curriculum:validate`, без запроса модели. Пакет содержит100структурированных уроков,1260заданий,106foundations,12культурных модулей,91каталожную запись, цели/маршрут/источники и полный export kk/ru/en интерфейса. Не содержит ученических данных, секретов, новых источников/выдуманных TOC или присвоенных одобрений.

`manifest.json` фиксирует source SHA и SHA256 каждого материала. `REVIEW.tsv` — замечания к точной версии: reviewer/date/objective alignment/Kazakh accuracy/answers/age-culture/decision/comment/source-or-correction. Поле решения по умолчанию pending; пустая форма — не одобрение. `START_HERE.md` даёт порядок работы и публикации; `LEGAL.tsv` — отдельные пять решений юриста. TSV не обходит серверные полномочия и не импортирует одобрения автоматически.

Покрытие16Human Review Required требований: expanded-lessons и100-substantial/lesson-rubrics — текст/задания/критерии; knowledge/forms-semantics —106правил и варианты1260заданий; explore/cultural-quality —12культурных текстов с источниками; localization/whole-platform/native-review — shared dictionaries и726UI-кандидатов; methodical-approval — версионная форма и независимый серверный reviewer; design-mobile/physical и ocr/camera — отдельный физический протокол с моделью устройства/ОС/браузером/шириной/клавиатурой/камерой/ошибками; audio/native-recordings — независимая запись/права/качество; phase-b/independent-qa — другой проверяющий, не автор пакета. Ни один из этих16статусов не меняется лишь от наличия экспорта.

Публикация: teacher сохраняет новую Draft-версию → submit → другой серверный methodist/admin проверяет все6критериев и комментирует → Approved → только administrator публикует неизменяемую версию. Автор не одобряет себя, редактирование инвалидирует прежнее review. Synthetic QA approval с явно тестовым названием не является методической аттестацией реального урока.
