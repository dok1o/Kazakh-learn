# TIL — тестовое облако и границы допуска

## Текущий допуск — 20.10.2026

Локальный Release Gate открыт **только для авторизации отдельного синтетического тестового окружения**. Действующий реестр — `data/readiness/requirements.json`, те же110ID и шесть согласованных статусов. `npm run readiness:check` проверяет отсутствие незавершённых локальных блокеров; он не заменяет приёмку облака и не выдаёт разрешение на public production.

Не выполнены push, merge, remote migrations или deployment. GitHub Pages и main не менять. Следующая контрольная точка — подключение Supabase Connector и Vercel Connector владельцем; **ручное создание ресурсов заранее не требуется**. Пароли, токены, service role и OAuth secrets не присылать в чат.

## Воспроизводимый локальный запуск

Node22.22+, `npm ci`, затем:

```sh
npm run doctor
npm run lint
npm test
npm run build
npm run test:e2e:sandbox
node scripts/check-static-export.mjs
BASE_PATH=/Kazakh-learn npm run build
node scripts/check-static-export.mjs /Kazakh-learn
npm run build # вернуть root export
npm run validate:curriculum
npm run engine:validate
npm run engine:imports:test
npm run benchmark:validate
npm run locale:audit
npm run readiness:check
```

Не запускать browser suite одновременно с пересборкой `out/`. `npm run dev` слушает `0.0.0.0:3000`, разрешает Arena preview origin. `npm run start` обслуживает существующий `out/`; перед browser tests необходима актуальная root-сборка. Тестирование размеров экрана, клавиатуры и200%text resize не считается физической проверкой устройств.

Доказательства и ограничения — `docs/evidence/LOCAL_READINESS_TESTS.md`. Независимого QA-агента среди доступных инструментов нет; выполнен отдельный агентский этап самопроверки, не независимый аудит.

## После авторизации коннекторов

Агент сначала получает список доступных операций каждого коннектора и доступные проектные параметры. Нельзя выдумывать недоступные операции/идентификаторы или просить владельца выполнять ручной setup, если действие доступно коннектору.

1. Проверить бесплатный тариф/лимиты. Создать **отдельные test** Supabase и Vercel ресурсы. Если создание потребует оплаты, остановиться и согласовать её. Не использовать школьную/production БД.
2. Применить baseline и все последующие файлы `supabase/migrations/` по имени, включая0010 (independent generated-review roles) и0011 (opt-in snapshot CAS sync). Сохранить результат каждой миграции; сверить grants/RLS и отсутствие неожиданных public Storage buckets.
3. Создать через Auth Admin API пять синтетических аккаунтов с адресами `teacher`, `student`, `outsider`, `methodist`, `administrator` в домене `til-test.invalid`. Пароли генерировать только в защищённой среде, не сохранять в Git/отчёте. После этого выполнить `supabase/seed.sql`: он идемпотентен, не создаёт поддельные работы/одобрения и отказывается работать с нетестовыми идентичностями. Роли — тестовые разрешения, не подтверждение квалификации человека.
4. Развернуть `generate-lesson`, `curriculum-lesson`, `delete-account` с JWT verification и серверной проверкой пользователя. Service key остаётся только в Supabase server secret store. Generation по умолчанию выключена, до параметров собственной модели не показывать AI-успех.
5. Получить публичный URL и publishable/anon key через доступную защищённую конфигурацию. В Vercel задавать только `NEXT_PUBLIC_SUPABASE_URL` и один публичный ключ. Root — корень репозитория; `vercel.json`: `npm ci`, `npm run build`, output `out`. Для test Preview не задавать `BASE_PATH`/`NEXT_PUBLIC_BASE_PATH`; действующий Pages workflow не трогать.
6. Создать только Preview Deployment. Предпочтительно через доступную deployment-операцию коннектора без изменения production. Если потребуется git push, использовать только текущую сессионную ветку `arena/dbfc81db-kazakh-learn` после явного согласования; другую ветку не создавать и main не менять.
7. Установить точный Preview origin в Edge `ALLOWED_ORIGINS`; в Auth Site URL/redirect allowlist — точные test URL. Google OAuth настраивать только при доступных owner credentials/операциях; отсутствие Google secret отдельно обозначить, а не подменять email-входом как «успешный Google».
8. Выполнить независимые browser contexts teacher/student/outsider/methodist/admin: email/recovery/session, классы/подгруппы/работы/revision/resubmit, self-review denial, публикацию неизменяемой версии, Live QR/private WebSocket/reconnect/idempotence, snapshot CAS/conflict/account switch, экспорт/удаление. Проверить запросы напрямую, а не только скрытые кнопки.
9. Предоставить реальный Preview URL, фактические результаты и оставшиеся внешние ограничения. До этого никакая рабочая облачная ссылка не заявляется.

## Конфигурация и данные

`.env.example` — инвентарь **используемых** переменных, не файл настоящих значений. `doctor`/prebuild проверяют форму URL/ключа, запрещают известные привилегированные public keys и печатают только коды/наличие. Они не проверяют JWT подпись и не сертифицируют отсутствие всех секретов.

Supabase предоставляет `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` только серверным функциям. `KAZAKH_AI_*` — только собственная модель, без скрытого провайдера; реальный104-case benchmark не запускать до согласования расходов. TTS/ASR server protocol/параметры пока внешняя зависимость; не добавлять фиктивные env-поля или обещание работающего speech API. Локальные казахские системные голоса и разрешённые личные файлы используют честный unavailable state.

OCR, PDF, личный ҚМЖ/КТЖ и аудиофайлы остаются на устройстве. В текущем интерфейсе **нет browser Storage upload path**: не создавать public bucket «для удобства». На test cloud проверить deny-by-default Storage и отсутствие public policies; это не заявка на реализованную облачную загрузку файлов.

Личная learning-state синхронизация включается только после отдельного согласия в Account для текущего sign-in session. CAS revision не позволяет тихо перезаписать другое устройство; конфликт останавливает запись. Пользователь явно проверяет/восстанавливает облачную копию либо выбирает локальную. Смена аккаунта снимает согласие, старые ответы игнорируются. Школьные работы/результаты хранятся отдельно и не становятся доверенными из-за пользовательского snapshot.

## Откат тестового окружения

До миграций сохранить доступный test backup/schema/migration history. Frontend rollback — вернуть предыдущий **test Preview artifact**, не production/Pages/main. Отключить генерацию/неисправные Edge endpoints и остановить opt-in sync при интеграционном дефекте. Откат frontend не откатывает БД.

Миграции additive; не выполнять разрушительный down/reset на неизвестном проекте. При неудаче чистого синтетического bootstrap безопаснее остановить окружение и восстановить сохранённый test backup либо, после согласования удаления, пересоздать именно test project. Не удалять проект, не сверив его идентификатор и принадлежность. Ни remote reset, ни удаление test project в этой сессии не выполнялись.

## Ограничения, не закрывающие test-cloud gate

- Managed Auth/RLS/Realtime/Storage/SMTP/Vercel/Google ещё требуют реального облачного доказательства.
- Все91 индивидуальные поиски источников приняты владельцем; новые повторные исследования без новых оснований не ведутся. Недоступные TOC не заменены выдуманными темами/полным годовым покрытием.
- Методическое, языковое и культурное одобрение, разрешённые записи, собственная модель и физические устройства — отдельные внешние требования.
- Нет разрешения на реальные данные несовершеннолетних, public production, платные ресурсы или merge main. Правовая проверка Казахстана/инфраструктуры/согласий обязательна перед реальными школами, но не перед синтетическим test stand.
