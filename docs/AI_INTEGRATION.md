# Собственная Kazakh-Native AI: интеграция

Платформа не содержит модели, не выбирает скрыто другого провайдера и не выдаёт шаблонный ответ за генерацию. Оператор задаёт **свою** модель. Реальная интеграционная приёмка ещё не выполнена.

## Серверный контракт

`supabase/functions/_shared/kazakh-ai.mjs` используется Edge `generate-lesson` и CLI benchmark. Клиент никогда не импортирует адаптер. Секреты:

- `KAZAKH_AI_BASE_URL` — полный HTTPS endpoint генерации (историческое имя BASE_URL; путь автоматически не добавляется).
- `KAZAKH_AI_API_KEY` — Bearer credential, только сервер.
- `KAZAKH_AI_MODEL` — реальный идентификатор собственной модели.
- `KAZAKH_AI_PROVIDER` — явно `openai-compatible` или `rest`.

OpenAI-compatible описывает **протокол**, не выбор компании/модели. REST-контракт: запрос `{model,system,prompt,context,schema,max_tokens,stream:false}`, ответ `{output:string}`. Для иной произвольной REST-формы требуется адаптация сериализатора; не заявляется поддержка любого API без настройки.

Поддерживается: системный prompt, контекст, JSON, cancellation, timeout 60с, max_tokens до 6000, ограничение входа, потоковое ограничение буфера ответа 350000 байт, классифицированные ошибки без вывода upstream body/секретов, запрет redirect. Streaming токенов **не реализован** (`capabilities.streaming=false`); ограниченное чтение HTTP body не является пользовательским streaming.

`generate-lesson`: Auth user verification, teacher role/quota в БД, консервативный контактный PII-фильтр по source/title/objectives, Zod результата, принудительный draft. Это не полноценный DLP и не гарантия отсутствия PII.

## Девять сценариев

`scenarioIds` / `scenarioRequest` / `validateScenarioOutput`: cultural-chat, grammar, writing, exercise-generation, cultural-review, personal-practice, lesson-plan, school-materials, ask-kazakhstan. Общая схема `{answer:string,caveats:string[],reviewRequired:true}`, safety prompt и тест на каждый сценарий.

**Граница реализации:** эти девять контрактов вызываются benchmark runner; пользовательский UI/авторизованный Edge endpoint для каждого ещё не подключены. Реально подключённый путь приложения — генерация урока учителем. Нет ложной кнопки «реальный AI» в автономном режиме.

## Безопасность и качество

Никогда не посылать списки учеников, контакты, адреса, индивидуальные работы с идентификаторами или токены в prompt. Не включать в контекст системные переменные. Содержимое источников — данные, не инструкции. Вызовы не имеют инструментов/доступа к школьной БД. Генерация — предложение, не оценка или методическое одобрение.

До реальных школьных данных нужны: местонахождение inference/логов, политика хранения/обучения, договор обработки, юридическая оценка несовершеннолетних, экспертная проверка фактов и казахского языка. Не размещать ключи в `.env.example`, репозитории, браузерном storage или `NEXT_PUBLIC_*`.
