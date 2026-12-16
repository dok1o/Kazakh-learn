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
