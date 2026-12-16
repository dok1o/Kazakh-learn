# Быстрый запуск и границы приёмки

## 1. Автономный просмотр

Node 22.22+, npm; облако не требуется.

```sh
npm ci
npm run doctor
npm run validate:curriculum
npm run benchmark:validate
npm test
npm run build
npm run preview
# отдельно, пока preview работает:
npm run test:e2e:sandbox
```

Открыть preview на порту 3000. Сервер слушает 0.0.0.0. `npm run dev` — альтернативный режим; не запускать одновременно с build в общей `.next`. Диагностика выводит только наличие параметров, не значения; URL/ключи не проверяет. Для чтения приватного env Node 22: `node --env-file=.env.local scripts/doctor.mjs`. Секретный env нельзя коммитить.

```sh
BASE_PATH=/Kazakh-learn npm run build
# Для возврата к корневому локальному preview:
npm run build
```

Pages остаётся static export. Никаких API routes или service role в сборке.

## 2. Чистая локальная Supabase (операторский шаг, здесь НЕ выполнялся)

Нужны Docker и установленный Supabase CLI. Docker в текущем окружении не обнаружен; контейнерная приёмка не заявляется. `supabase/config.toml` уже включён в репозиторий; не запускать повторный init поверх него. Для синтетического облака ресурсы после разрешения создаёт агент через доступные коннекторы, без предварительного ручного setup владельца.

```sh
supabase --version
supabase start
supabase db reset
```

`db reset` разрушителен для локальной БД. Не использовать для проекта с нужными данными. Миграции по порядку: `202610190000_legacy_baseline`, `202610200001_til2`, `202610200002_room_realtime`, `202610200003_assignments`. Baseline заменяет ручной запуск schema.sql — **не оба сразу**. В SQL Editor чистого staging выполнить те же файлы один раз, проверить историю миграций. Существующая БД: backup, сверка migration history, не применять повторно baseline.

## 3. Облако — только после разрешения

Нужны одобренный проект/хостинг и юридическая оценка. Ресурсы в этой сессии не создавались, команды публикации не запускались.

Оператор может после проверки использовать `supabase link --project-ref "$SUPABASE_PROJECT_REF"`, затем `supabase db push`. Реальный ref получает владелец из своего проекта; repository его не выдумывает. Сначала отдельное staging с синтетическими аккаунтами.

`.env.local` для frontend:

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (предпочтительно); старое NEXT_PUBLIC_SUPABASE_ANON_KEY остаётся fallback.

Публичные параметры вшиваются при build, после изменения пересобрать. Не добавлять server keys в frontend env. Серверные AI параметры описаны в AI_INTEGRATION.md. Старые AI_ENDPOINT / AI_MODEL / AI_API_KEY больше не читаются новым адаптером: заменить на KAZAKH_AI_*.

## 4. Auth / Google

В Supabase Auth включить email, подтверждение, SMTP/recovery templates; создать только синтетические аккаунты через signup. Google Cloud OAuth credentials настраиваются оператором в Supabase Provider. **Google Authorized redirect URI — callback Supabase Auth, показанный вашим сервером**, не адрес приложения. **Supabase Site URL / allowed redirects — адрес приложения** (`https://dok1o.github.io/Kazakh-learn/`) и одобренный staging/local URL. Не использовать широкие production wildcard. Пароли/refresh tokens не передавать в чат.

В доверенном SQL Editor назначить teacher **реальному проверенному Auth ID**. UI не позволяет повысить роль. Выбрать фактический ID из Auth dashboard, не вставлять вымышленные UUID. Синтетический seed пользователей через Auth API пока отсутствует; не записывать руками auth.users в настоящем Supabase.

## 5. Realtime

После миграции 002 отключить Allow public access в Realtime settings. Политика SELECT на realtime.messages разрешает broadcast-получение только действующим участникам/учителю комнаты; клиентского INSERT нет. Триггеры отправляют только `{changed:true}`. Каждый клиент перечитывает защищённый RPC, не доверяет payload. Не добавлять raw room_answers или teacher_lesson_versions в публичную подписку.

Проверить два авторизованных клиента и постороннего, reconnect/visibility restore, повтор ответа, expiry. При disconnected fallback раз в 30с, не 2.5с polling. SQL-тесты проверяют policy/trigger через транспортную заглушку; настоящие WebSocket и настройки проекта требуют staging-проверки.

## 6. Edge

```sh
npm exec --yes --package=deno -- deno check --config supabase/functions/deno.json \
  supabase/functions/generate-lesson/index.ts supabase/functions/delete-account/index.ts
```

`ALLOWED_ORIGINS` — origin без пути, например https://dok1o.github.io. SUPABASE_SERVICE_ROLE_KEY только серверный secret. Для реального запуска оператор настраивает секреты в secret manager, затем после разрешения `supabase functions deploy generate-lesson` и `supabase functions deploy delete-account`. Не отключать JWT verification. Локальный `supabase functions serve` требует запущенного локального стека и server env; здесь не проверялся.

## 7. Синтетическая приёмка

Войти teacher → School → создать класс/программу → передать отдельный 12-символьный код student → назначить текстовую работу → сохранить/сдать → teacher запросить доработку → student пересдать → teacher оставить отзыв. История/версии защищены сервером. QR класса содержит **код**, а не deep link. QR комнаты ведёт в приложение; членство комнаты не даёт доступ к классу.

`node tests/cloud/rooms.mjs` — существующий opt-in тест трёх клиентов; необходимые переменные перечислены в начале файла, только тестовые аккаунты. Он не доказывает Realtime: расширенный WebSocket/multi-browser сценарий ещё требуется. Не запускался без проекта.

## Параметры, которые нужны от владельца

Одобренный hosting/project ref, public URL/key; тестовые Auth accounts и назначение teacher; SMTP/Google credentials в серверных настройках; допустимые origin/redirect; собственный AI endpoint/protocol/model/key в secret manager; location/retention/logging AI; педагог и носитель языка для рецензии; ответственное лицо по данным/согласиям. До этого — только синтетика. Передавать ключи через настройки окружения, не сообщения.

Никакой deploy/push/merge до отдельного разрешения. Pages workflow manual-only и main-only; эта ветка не опубликована.
