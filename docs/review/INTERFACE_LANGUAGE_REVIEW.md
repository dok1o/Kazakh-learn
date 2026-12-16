# Interface language review export

Machine inventory; NOT independent linguistic approval. Inline UI, accessibility labels and translation/error call candidates follow. Strings in educational source texts remain in Kazakh intentionally. Dynamic computed errors and dictionary coverage still need scenario review. No learner/private imported content is included.

| Source | UI candidate / locale variants | Review |
|---|---|---|
| src/components/App.tsx:123 | noPractice | pending |
| src/components/App.tsx:138 | TIL… | pending |
| src/components/App.tsx:190 | culture | pending |
| src/components/App.tsx:227 | culture | pending |
| src/components/App.tsx:229 | schoolNav | pending |
| src/components/App.tsx:230 | studioNav | pending |
| src/components/App.tsx:233 | liveNav | pending |
| src/components/App.tsx:236 | account | pending |
| src/components/App.tsx:245 | TIL home | pending |
| src/components/App.tsx:249 | TIL | pending |
| src/components/App.tsx:263 | guest | pending |
| src/components/App.tsx:265 | local | pending |
| src/components/App.tsx:273 | TIL home | pending |
| src/components/App.tsx:285 | account | pending |
| src/components/App.tsx:288 | navigation | pending |
| src/components/App.tsx:304 | TIL… | pending |
| src/components/App.tsx:310 | Қазақша интерфейс — редакциялық нұсқа. Кейбір бөлімдер орысша немесе ағылшынша көрсетіледі. Мұғалімнің тексеруі қажет. | pending |
| src/components/Landing.tsx:49 | continueCourse | pending |
| src/components/Landing.tsx:59 | choose | pending |
| src/components/Landing.tsx:61 | Teacher Studio | pending |
| src/components/Landing.tsx:65 | interfaceLang | pending |
| src/components/Landing.tsx:73 | RU | pending |
| src/components/Landing.tsx:74 | ҚАЗ | pending |
| src/components/Landing.tsx:75 | EN | pending |
| src/components/Landing.tsx:78 | login | pending |
| src/components/Landing.tsx:92 | TIL — LANGUAGE / CULTURE / EDUCATION | pending |
| src/components/Landing.tsx:94 | headline | pending |
| src/components/Landing.tsx:95 | intro | pending |
| src/components/Landing.tsx:98 | choose | pending |
| src/components/Landing.tsx:103 | preview | pending |
| src/components/Landing.tsx:108 | ALATAU / | pending |
| src/components/Landing.tsx:115 | choose | pending |
| src/components/Landing.tsx:119 | TIL | pending |
| src/components/Landing.tsx:128 | startBtn | pending |
| src/components/Landing.tsx:135 | teacher | pending |
| src/components/Landing.tsx:135 | → Teacher Studio | pending |
| src/components/Landing.tsx:137 | studioDesc | pending |
| src/components/Landing.tsx:145 | 02 / TIL METHOD | pending |
| src/components/Landing.tsx:146 | method | pending |
| src/components/Landing.tsx:148 | methodDesc | pending |
| src/components/Landing.tsx:154 | preview | pending |
| src/components/Landing.tsx:161 | BARYS / TIL | pending |
| src/components/Landing.tsx:163 | culture | pending |
| src/components/Landing.tsx:175 | culture | pending |
| src/components/Landing.tsx:177 | stories | pending |
| src/components/Landing.tsx:184 | footerTag | pending |
| src/components/Landing.tsx:187 | privacy | pending |
| src/components/Landing.tsx:190 | terms | pending |
| src/components/Landing.tsx:216 | back | pending |
| src/components/Landing.tsx:260 | Interface language | pending |
| src/components/Landing.tsx:262 | EN | pending |
| src/components/Landing.tsx:263 | RU | pending |
| src/components/LearnHome.tsx:20 | TIL Explore / | pending |
| src/components/LearnHome.tsx:106 | Completed | pending |
| src/components/LessonPlayer.tsx:398 | TIL / EXPLORE | pending |
| src/components/LessonPlayer.tsx:506 | Exit lesson | pending |
| src/components/LessonPlayer.tsx:536 | Translation hints | pending |
| src/components/LessonPlayer.tsx:919 | Your answer in Kazakh | pending |
| src/components/LessonPlayer.tsx:923 | Kazakh letters | pending |
| src/components/Screens.tsx:171 | Add course word | pending |
| src/components/Screens.tsx:195 | Filter | pending |
| src/components/Screens.tsx:277 | Close | pending |
| src/components/Screens.tsx:663 | Listening contrast | pending |
| src/components/Screens.tsx:826 | Exit story | pending |
| src/components/Screens.tsx:998 | TIL / LEARNING RECORD | pending |
| src/components/Screens.tsx:1127 | autoWords | pending |
| src/components/ui.tsx:40 | TIL — Learn Kazakh | pending |
| src/components/ui.tsx:42 | til | pending |
| src/components/ui.tsx:61 | Barys, the snow-leopard learning companion | pending |
| src/components/ui.tsx:292 | audioUnavailable | pending |
| src/modules/assessment/integration.test.tsx:37 | Answer twice | pending |
| src/modules/assessment/integration.test.tsx:117 | preview | pending |
| src/modules/assessment/integration.test.tsx:121 | Finished | pending |
| src/modules/assessment/integration.test.tsx:143 | graded | pending |
| src/modules/assessment/integration.test.tsx:147 | Finished | pending |
| src/modules/auth/Account.tsx:27 | Сессия оқылмады. Қайта кіріңіз. \| Не удалось прочитать сессию. Войдите заново. \| Could not read session. Sign in again. | pending |
| src/modules/auth/Account.tsx:49 | Әрекет орындалмады. Қосылымды, кіру деректерін және аккаунт рұқсатын тексеріп, қайталаңыз. \| Действие не выполнено. Проверьте соединение, данные входа и права аккаунта; повторите попытку. \| Action failed. Check connection, sign-in details and account permissions, then retry. | pending |
| src/modules/auth/Account.tsx:62 | TIL / ACCOUNT | pending |
| src/modules/auth/Account.tsx:63 | account | pending |
| src/modules/auth/Account.tsx:65 | Бұлттық қосылым бапталмаған. Google және электрондық пошта арқылы кіру платформа иесі Supabase-ті қосқаннан кейін қолжетімді болады. Сабақтар мен сөздік осы құрылғыда сақтала береді. Бұл режим бұлтта аккаунт ашпайды. \| Облачное подключение не настроено. Вход через Google и email станет доступен после подключения Supabase владельцем платформы. Ваши уроки и словарь продолжают сохраняться локально. Это не регистрация в облаке. \| Cloud access is not configured. Google and email sign-in require the operator to connect Supabase. Lessons and your notebook continue to work locally. No cloud account is created in this mode. | pending |
| src/modules/auth/Account.tsx:76 | TIL / ACCOUNT | pending |
| src/modules/auth/Account.tsx:77 | account | pending |
| src/modules/auth/Account.tsx:104 | Электрондық поштаңызды тексеріңіз. \| Проверьте вашу почту. \| Check your email. | pending |
| src/modules/auth/Account.tsx:109 | Дайын. \| Готово. \| Done. | pending |
| src/modules/auth/Account.tsx:123 | Кіру \| Вход \| Sign in | pending |
| src/modules/auth/Account.tsx:125 | Тіркелу \| Регистрация \| Sign up | pending |
| src/modules/auth/Account.tsx:126 | Құпиясөзді қалпына келтіру \| Восстановить пароль \| Reset password | pending |
| src/modules/auth/Account.tsx:136 | Электрондық пошта \| Электронная почта \| Email | pending |
| src/modules/auth/Account.tsx:149 | Құпиясөз (кемінде 12 таңба) \| Пароль (не менее 12 символов) \| Password (at least 12 characters) | pending |
| src/modules/auth/Account.tsx:168 | Жалғастыру \| Продолжить \| Continue | pending |
| src/modules/auth/Account.tsx:184 | Google | pending |
| src/modules/auth/Account.tsx:191 | Қонақ тарихы тек сіздің сұрауыңызбен көшіріледі. Бастапқы til-state-v1 жойылмайды. Көшірме расталған мектеп бағалауы емес. \| Перенос гостевой истории — только по вашему запросу. Оригинал til-state-v1 не удаляется. Снимок не является подтверждённой школьной успеваемостью. \| Guest history transfer is opt-in. The original til-state-v1 backup is retained. A personal snapshot is not verified school assessment data. | pending |
| src/modules/auth/Account.tsx:211 | Бұлтта тарих бар. Оны қалпына келтіруге болады; деректерді қорғау үшін үстінен жазу өшірілген. \| В облаке уже есть история. Можно восстановить её; перезапись отключена для защиты данных. \| A cloud snapshot exists. Restore it below; overwriting is disabled to protect existing data. | pending |
| src/modules/auth/Account.tsx:216 | Бұлттық көшірме жоқ. Құрылғыдағы тарихты көшіруге болады. \| Облачного снимка нет. Можно перенести локальную историю. \| No cloud snapshot yet. You can transfer local history. | pending |
| src/modules/auth/Account.tsx:225 | Бұлттағы тарихты тексеру \| Проверить облачную историю \| Check cloud history | pending |
| src/modules/auth/Account.tsx:243 | Тарих бір рет көшірілді. Қайталанған жазбалар жасалмады. \| История перенесена один раз. Дубликаты не созданы. \| History transferred once. No duplicate records created. | pending |
| src/modules/auth/Account.tsx:252 | Қонақ тарихын көшіру \| Перенести гостевую историю \| Transfer guest history | pending |
| src/modules/auth/Account.tsx:267 | Құрылғыдағы тарихты бұлттық көшірмемен алмастыру керек пе? \| Заменить локальную историю облачным снимком? \| Replace local history with the cloud snapshot? | pending |
| src/modules/auth/Account.tsx:287 | Қалпына келтірілді. Құрылғыдағы сақтық көшірме сақталды. \| Восстановлено. Локальная резервная копия сохранена. \| Restored. A local backup was retained. | pending |
| src/modules/auth/Account.tsx:296 | Көшірмені осы құрылғыда қалпына келтіру \| Восстановить снимок на устройстве \| Restore snapshot to this device | pending |
| src/modules/auth/Account.tsx:314 | Шығу \| Выйти \| Sign out | pending |
| src/modules/auth/Account.tsx:323 | Бұлттағы аккаунт пен оған байланысты барлық деректерді жою керек пе? \| Удалить облачный аккаунт и все связанные данные? \| Delete your cloud account and all associated data? | pending |
| src/modules/auth/Account.tsx:338 | Бұлттағы аккаунтты жою \| Удалить облачный аккаунт \| Delete cloud account | pending |
| src/modules/auth/Account.tsx:347 | Күте тұрыңыз… \| Подождите… \| Please wait… | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:62 | Данные знаний не распознаны и не перезаписаны. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:65 | Хранилище знаний недоступно. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:74 | Не удалось сохранить результаты. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:83 | Локальный кеш недоступен. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:144 | Материал поставлен в очередь. Повторите запрос позже. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:146 | Материал не получен: проверьте подключение, доступ, подтверждённую программу и настройки серверного ИИ. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:156 | TIL Adaptive Curriculum Engine | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:158 | TIL ADAPTIVE CURRICULUM ENGINE | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:160 | Маршрут по данным. Практика по знаниям. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:170 | Структура программы ( | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:171 | ) · версия | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:220 | Ранее сохранённые материалы ( | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:220 | ) · доступны без ИИ | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:242 | · материал | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:246 | Цели | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:256 | Сөздік / Словарь | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:265 | Примеры | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:272 | Сценарий для чтения преподавателем, не аудиозапись: | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:284 | Критерии: | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:286 | Ответ и объяснение | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:294 | Граф опор и короткая практика | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:297 | Авторская методическая модель TIL, ожидает экспертной проверки. Это не оглавление учебника | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:298 | класса и не доказанное соответствие выбранной школьной теме. Выберите опору самостоятельно. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:303 | Опора для практики | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:305 | Опора для практики | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:325 | Один верный ответ не означает освоения. Повтор того же задания не создаёт независимого подтверждения; смена учебника сохраняет общие навыки. | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:371 | Не отвечено — нет данных | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:381 | Проверить короткое задание | pending |
| src/modules/curriculum-engine/EngineWorkspace.tsx:391 | Знания сохраняются в этом браузере отдельно от школьной позиции. Имена и контакты не требуются. Автоматическая генерация и предварительная загрузка сейчас не запускаются. | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:31 | Сақталған дерек танылмады; ол қайта жазылмайды. / Сохранение не распознано и не перезаписано. | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:42 | Сақтау мүмкін болмады. Жазбаңызды көшіріп алыңыз. / Не удалось сохранить; скопируйте работу. | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:55 | TIL тілдік негіздер | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:57 | Тілдік негіздер / Базовые языковые материалы ( | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:60 | Авторлық қысқа сабақтар. Кез келген тақырыптан бастаңыз; алдыңғысы автоматты аяқталмайды. Бұл толық жылдық курс не жаңа оқулық оглавлениесі емес. Сынып пен жасқа сәйкестігі әдіскермен тексерілмеген. / Авторские базовые материалы, не полный годовой курс. Методическая проверка ожидается. | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:67 | Тақырыпты іздеу / Поиск темы | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:71 | Тақырыпты таңдау / Выбор темы | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:78 | Таңдаңыз / Выберите | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:96 | Тілдік негіз сабағы | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:114 | Мұғалімге экспорт / Экспорт для проверки | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:117 | Тексеру күтілуде / Pending review · | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:119 | Мақсат / Цель | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:123 | Түсіндіру / Теория | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:125 | Үлгі / Пример | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:131 | Қамту шегі / Ограничения | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:139 | Тірек тақырыптар / Опоры (міндетті емес / необязательно) | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:153 | Практика | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:183 | Жиі қате / Разбор ошибки | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:201 | Өзіндік тексеру / Критерии | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:208 | Жазылым мен айтылым автоматты бағаланбайды. Аудиосыз тыңдалым тіркелмейді. Жауап беру білімді толық меңгеру дегенді білдірмейді. | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:212 | Дерек негізі / Источники | pending |
| src/modules/curriculum-engine/FoundationLibrary.tsx:221 | Бағдарлама контексі | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:28 | ocrTitle | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:29 | ocrPrivacy | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:31 | ocrFile | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:45 | ocrFirst | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:56 | ocrPages | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:74 | ocrRights | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:85 | ocrLoading | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:98 | ocrReady | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:102 | ocrCancelled | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:105 | ocrError | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:111 | ocrCancelled | pending |
| src/modules/curriculum-engine/PrivateTocReader.tsx:124 | ocrCancel | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:74 | audioTitle | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:77 | speed | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:93 | voiceError | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:104 | stop | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:109 | recording | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:117 | audioLimit | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:128 | audioPrivacy | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:136 | recording | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:144 | cacheConsent | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:153 | cacheSaved | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:155 | cacheError | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:159 | cacheSave | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:175 | cacheError | pending |
| src/modules/curriculum-engine/SchoolAudio.tsx:179 | cacheRemove | pending |
| src/modules/education/Classroom.tsx:90 | Әрекет орындалмады. Кіруді, рұқсатты және деректердің жаңа нұсқасын тексеріңіз. \| Действие не выполнено. Проверьте вход, права и актуальность данных. \| Action failed. Check sign-in, permissions and current data. | pending |
| src/modules/education/Classroom.tsx:124 | Сыныптар үшін мектептің бекітілген сервері қажет. Жергілікті режим қосылуды еліктемейді. \| Для классов нужен согласованный сервер школы. Локальный режим не имитирует подключения. \| Classes require an approved school backend. Local mode does not simulate connections. | pending |
| src/modules/education/Classroom.tsx:134 | Сыныптармен жұмыс істеу үшін аккаунтқа кіріңіз. \| Войдите в аккаунт для работы с классами. \| Sign in through Account to use classes. | pending |
| src/modules/education/Classroom.tsx:161 | Сыныптар және тапсырмалар \| Классы и задания \| Classes and assignments | pending |
| src/modules/education/Classroom.tsx:168 | AI ұсынысы ресми баға емес. Бұл нұсқада жауаптар мәтін түрінде; аудио және файл жүктеу жоқ. \| AI-предложение не является официальной оценкой. Ответы в этой версии — текстовые; загрузки аудио и файлов нет. \| AI suggestions are not official grades. This version accepts text responses; no audio or file uploads. | pending |
| src/modules/education/Classroom.tsx:180 | Жаңарту \| Обновить \| Refresh | pending |
| src/modules/education/Classroom.tsx:196 | Сынып коды \| Код класса \| Class code | pending |
| src/modules/education/Classroom.tsx:206 | Қосылу \| Вступить \| Join | pending |
| src/modules/education/Classroom.tsx:211 | Сынып құру \| Создать класс \| Create class | pending |
| src/modules/education/Classroom.tsx:231 | Атауы \| Название \| Title | pending |
| src/modules/education/Classroom.tsx:235 | Сынып \| Класс \| Grade | pending |
| src/modules/education/Classroom.tsx:246 | Бағдарлама \| Программа \| Program | pending |
| src/modules/education/Classroom.tsx:249 | 11 · №399 / 84 · Қазақ тілі мен әдебиеті | pending |
| src/modules/education/Classroom.tsx:252 | Мұғалімнің жеке жоспары \| План учителя \| Teacher-defined plan | pending |
| src/modules/education/Classroom.tsx:264 | Құру \| Создать \| Create | pending |
| src/modules/education/Classroom.tsx:276 | Мұрағатта \| В архиве \| Archived | pending |
| src/modules/education/Classroom.tsx:277 | Белсенді \| Активен \| Active | pending |
| src/modules/education/Classroom.tsx:280 | Ағымдағы тақырып \| Текущая тема \| Current topic | pending |
| src/modules/education/Classroom.tsx:282 | Әлі берілмеген \| Пока не назначена \| Not assigned yet | pending |
| src/modules/education/Classroom.tsx:288 | Сыныпты басқару \| Управление классом \| Manage class | pending |
| src/modules/education/Classroom.tsx:294 | Ағымдағы тақырып \| Текущая тема \| Current topic | pending |
| src/modules/education/Classroom.tsx:300 | Сынып атауын өзгерту \| Переименовать класс \| Rename class | pending |
| src/modules/education/Classroom.tsx:343 | Сақтау \| Сохранить \| Save | pending |
| src/modules/education/Classroom.tsx:366 | Шақыру кодын жаңарту (ескі код тоқтайды) \| Обновить код приглашения (старый перестанет работать) \| Rotate invitation (old code stops working) | pending |
| src/modules/education/Classroom.tsx:375 | Қатысушы \| Участник \| Member | pending |
| src/modules/education/Classroom.tsx:383 | Қатысушыны сыныптан шығару керек пе? Жұмыс тарихы сақталады. \| Исключить участника из класса? История работ сохранится. \| Remove member from class? Work history is retained. | pending |
| src/modules/education/Classroom.tsx:405 | Сыныптан шығару \| Исключить из класса \| Remove from class | pending |
| src/modules/education/Classroom.tsx:417 | Сынып жұмыстарының қорытындысы \| Сводка работ класса \| Class work summary | pending |
| src/modules/education/Classroom.tsx:424 | Орындалу барысы (баға емес) \| Ход выполнения (не оценки) \| Completion progress (not grades) | pending |
| src/modules/education/Classroom.tsx:442 | Мерзімі өткен, әлі жіберілмеген \| Просрочено и ещё не сдано \| Past due and not yet submitted | pending |
| src/modules/education/Classroom.tsx:513 | Барысын CSV түрінде экспорттау \| Экспорт хода выполнения CSV \| Export progress CSV | pending |
| src/modules/education/Classroom.tsx:520 | Экспортта қатысушы идентификаторлары бар. Тек рұқсатты жерде сақтаңыз. Мәтін жауаптары қосылмайды; үлгерім бағасы есептелмейді. \| Экспорт содержит идентификаторы участников. Храните только в разрешённом месте. Текстовые ответы не включаются; оценки успеваемости не вычисляются. \| Export includes member identifiers. Store only in an approved location. Responses are excluded; no achievement grades are inferred. | pending |
| src/modules/education/Classroom.tsx:528 | Қатысушылар саны \| Участников \| Members | pending |
| src/modules/education/Classroom.tsx:532 | Шақыру коды \| Код приглашения \| Invite code | pending |
| src/modules/education/Classroom.tsx:550 | Қалпына келтіру \| Восстановить \| Restore | pending |
| src/modules/education/Classroom.tsx:551 | Мұрағаттау \| Архивировать \| Archive | pending |
| src/modules/education/Classroom.tsx:561 | Кодтың QR бейнесі \| QR кода \| QR of code | pending |
| src/modules/education/Classroom.tsx:567 | Тапсырма тағайындау \| Назначить задание \| Assign work | pending |
| src/modules/education/Classroom.tsx:599 | Атауы \| Название \| Title | pending |
| src/modules/education/Classroom.tsx:603 | Түрі \| Тип \| Type | pending |
| src/modules/education/Classroom.tsx:613 | Нұсқаулық пен материал \| Инструкция и материал \| Instructions and material | pending |
| src/modules/education/Classroom.tsx:625 | Бағалау өлшемдері \| Критерии \| Rubric | pending |
| src/modules/education/Classroom.tsx:629 | Мерзімі (осы құрылғы уақыты) \| Срок (часовой пояс устройства) \| Due (device timezone) | pending |
| src/modules/education/Classroom.tsx:638 | Барлығына: ешкімді белгілемеңіз. Таңдауға: қатысушыларды белгілеңіз. \| Всему классу: не отмечайте никого. Для подгруппы отметьте участников. \| Leave unchecked for everyone; select members for a subset. | pending |
| src/modules/education/Classroom.tsx:647 | Қатысушы \| Участник \| Member | pending |
| src/modules/education/Classroom.tsx:656 | Тағайындау \| Назначить \| Assign | pending |
| src/modules/education/Classroom.tsx:671 | Сынып кодының QR бейнесі \| QR с кодом класса \| Class code QR | pending |
| src/modules/education/Classroom.tsx:678 | Жабу \| Закрыть \| Close | pending |
| src/modules/education/Classroom.tsx:696 | Жұмыс басталғанға дейін тапсырманы өзгерту \| Изменить задание до начала работы \| Edit assignment before work starts | pending |
| src/modules/education/Classroom.tsx:721 | Атауы \| Название \| Title | pending |
| src/modules/education/Classroom.tsx:730 | Нұсқаулық \| Инструкция \| Instructions | pending |
| src/modules/education/Classroom.tsx:739 | Бағалау өлшемдері \| Критерии \| Rubric | pending |
| src/modules/education/Classroom.tsx:748 | Мерзім (құрылғы уақыты) \| Срок (время устройства) \| Due (device time) | pending |
| src/modules/education/Classroom.tsx:769 | Өзгерістерді сақтау \| Сохранить изменения \| Save changes | pending |
| src/modules/education/Classroom.tsx:785 | Қатысушы \| Участник \| Member | pending |
| src/modules/education/Classroom.tsx:795 | Мұғалім пікірі \| Комментарий учителя \| Teacher feedback | pending |
| src/modules/education/Classroom.tsx:800 | Жауап нұсқасы \| Черновик ответа \| Response draft | pending |
| src/modules/education/Classroom.tsx:845 | Нұсқалар тарихы \| История версий \| Version history | pending |
| src/modules/education/Classroom.tsx:861 | Техникалық нұсқалар экспорты (JSON) \| Технический экспорт версий (JSON) \| Technical version export (JSON) | pending |
| src/modules/education/Classroom.tsx:869 | Жабу \| Закрыть \| Close | pending |
| src/modules/education/Culture.tsx:30 | Сақталған жазба танылмады / Сохранение не распознано / Saved notes could not be read | pending |
| src/modules/education/Culture.tsx:41 | Жазба сақталмады; көшіріп алыңыз / Не удалось сохранить; скопируйте работу / Could not save; copy your notes | pending |
| src/modules/education/Culture.tsx:69 | TIL cultural journeys | pending |
| src/modules/education/Culture.tsx:72 | TIL EXPLORE · | pending |
| src/modules/education/Curriculum.tsx:17 | 11-сынып · Қазақ тілі мен әдебиеті \| 11 класс · Казахский язык и литература \| Grade 11 · Kazakh language and literature | pending |
| src/modules/education/Curriculum.tsx:24 | Оқыту тілі қазақша емес сыныптарға арналған бағдарлама бағыты. Деректердің бір бөлігі құрылымдалған; толық курс емес. Авторлық сабақ мұғалім тексеруін күтуде. Қазақша атаулар редакциялық аударма, тіл маманы тексеруі керек. \| Маршрут программы для классов с неказахским языком обучения. Частичная структуризация, не полный курс и не оглавление учебника. Авторский урок ожидает проверки учителя. Казахские названия — редакционные переводы, ожидают языковой проверки. \| Partial program route for non-Kazakh-medium classes, not a complete course or textbook contents. The original lesson and Kazakh display titles await teacher and language review. | pending |
| src/modules/education/Curriculum.tsx:36 | Дереккөз: №399, 84-қосымша \| Источник: №399, приложение 84 \| Source: Order 399, annex 84 | pending |
| src/modules/education/Curriculum.tsx:43 | Тоқсан \| Четверть \| Quarter | pending |
| src/modules/education/Curriculum.tsx:61 | Бағдарлама тақырыбы құрылымдалған · мұғалім мақұлдамаған \| Тема программы структурирована · не утверждена учителем \| Program topic structured · not teacher approved | pending |
| src/modules/education/Curriculum.tsx:72 | Оқулықтар: тексерілген метадеректер \| Учебники: сверенные метаданные \| Textbooks: source-checked metadata | pending |
| src/modules/education/Curriculum.tsx:97 | Электрондық нұсқа сілтемесі тексерілмеген. Қолданыс мерзімін жеке тексеру қажет. \| Ссылка на электронную версию не проверена. Действие конкретной позиции требует отдельной проверки. \| Electronic edition link unverified; row-level effectivity review pending. | pending |
| src/modules/education/Curriculum.tsx:112 | авторлық сабақ \| авторский урок \| original lesson | pending |
| src/modules/education/Curriculum.tsx:117 | Мұғалім тексеруін күтуде. Ресми баға қойылмайды. Тыңдалым мәтінін мұғалім оқиды; дайын жазба жоқ. \| Ожидает проверки учителя. Официальная оценка не выставляется. Текст для аудирования читает учитель; записи нет. \| Awaiting teacher review. No official grade. Teacher-read listening script; no recording available. | pending |
| src/modules/education/Curriculum.tsx:142 | Бағалау өлшемдері \| Критерии обсуждения \| Discussion rubric | pending |
| src/modules/education/Curriculum.tsx:150 | Қайта өңдеу \| Доработка \| Revision | pending |
| src/modules/education/Curriculum.tsx:158 | ҚМЖ · 45 минут · | pending |
| src/modules/education/Curriculum.tsx:158 | жоба \| черновик \| draft | pending |
| src/modules/education/Curriculum.tsx:161 | мин — | pending |
| src/modules/education/Curriculum.tsx:167 | Оқу мақсаттары және дереккөз \| Цели и источник \| Objectives and provenance | pending |
| src/modules/education/OriginalCourses.tsx:22 | TIL original school courses | pending |
| src/modules/education/OriginalCourses.tsx:25 | 1–11 сынып: TIL авторлық сабақтары \| 1–11 классы: авторские уроки TIL \| Grades 1–11: original TIL lessons | pending |
| src/modules/education/OriginalCourses.tsx:32 | 77 дербес оқылым сабағы. Сынып пен тоқсанға орналастыру — редакциялық ұсыныс; бұл толық мемлекеттік бағдарлама емес. Кез келген тақырыптан бастауға болады. Мұғалімнің тексеруі қажет. \| 77 самостоятельных уроков с оригинальными текстами. Распределение по классам и четвертям — редакционное предложение, не полная государственная программа. Начните с любой темы. Требуется проверка преподавателем. \| 77 independent original reading lessons. Grade and quarter placement is an editorial proposal, not a complete official programme. Start at any topic. Teacher review is required. | pending |
| src/modules/education/OriginalCourses.tsx:39 | Курс сыныбы \| Класс авторского курса \| Original course grade | pending |
| src/modules/education/OriginalCourses.tsx:41 | Original course grade | pending |
| src/modules/education/OriginalCourses.tsx:54 | сабақ \| уроков \| lessons | pending |
| src/modules/education/School.tsx:36 | school.0 | pending |
| src/modules/education/School.tsx:43 | TIL EDUCATION / | pending |
| src/modules/education/School.tsx:43 | local | pending |
| src/modules/education/School.tsx:44 | education | pending |
| src/modules/education/School.tsx:45 | school.1 | pending |
| src/modules/education/School.tsx:57 | school.2 | pending |
| src/modules/education/School.tsx:64 | school.3 | pending |
| src/modules/education/School.tsx:75 | school.4 | pending |
| src/modules/education/School.tsx:85 | Қазақша | pending |
| src/modules/education/School.tsx:86 | Русский | pending |
| src/modules/education/School.tsx:88 | school.5 | pending |
| src/modules/education/School.tsx:93 | school.6 | pending |
| src/modules/education/School.tsx:100 | Қазақ тілі | pending |
| src/modules/education/School.tsx:101 | Қазақ тілі мен әдебиеті | pending |
| src/modules/education/School.tsx:105 | school.7 | pending |
| src/modules/education/School.tsx:116 | school.8 | pending |
| src/modules/education/School.tsx:124 | school.9 | pending |
| src/modules/education/School.tsx:133 | school.10 | pending |
| src/modules/education/School.tsx:138 | school.11 | pending |
| src/modules/education/School.tsx:155 | school.12 | pending |
| src/modules/education/School.tsx:160 | school.13 | pending |
| src/modules/education/School.tsx:176 | school.14 | pending |
| src/modules/education/SchoolLearning.tsx:98 | Сохранение не распознано. Оно не перезаписано. | pending |
| src/modules/education/SchoolLearning.tsx:118 | Не удалось сохранить. Скопируйте письменную работу перед закрытием. | pending |
| src/modules/education/SchoolLearning.tsx:217 | Школьные уроки TIL | pending |
| src/modules/education/SchoolLearning.tsx:219 | Начать учебный урок | pending |
| src/modules/education/SchoolLearning.tsx:221 | Авторские материалы TIL · методическая проверка ожидается · AI API не вызывается. Ответы и работы сохраняются только в этом браузере. Открытые задания не получают автоматическую оценку владения языком. | pending |
| src/modules/education/SchoolLearning.tsx:228 | TIL авторлық қосымша курс · Не официальная годовая программа и не оглавление учебника · Original supplementary course, editorial grade placement; human review pending. | pending |
| src/modules/education/SchoolLearning.tsx:233 | TIL · Тақырып / Тема / Topic | pending |
| src/modules/education/SchoolLearning.tsx:235 | TIL original course topic | pending |
| src/modules/education/SchoolLearning.tsx:239 | Таңдаңыз / Выберите / Choose | pending |
| src/modules/education/SchoolLearning.tsx:260 | По учебнику | pending |
| src/modules/education/SchoolLearning.tsx:271 | По государственной программе | pending |
| src/modules/education/SchoolLearning.tsx:282 | Моё оглавление / программа учителя | pending |
| src/modules/education/SchoolLearning.tsx:291 | класс · | pending |
| src/modules/education/SchoolLearning.tsx:296 | Подтверждены заголовки и номера ниже, а не полное оглавление. Нумерация повторяется в разных частях. Это частичный маршрут по темам учебника, не копия его содержания. | pending |
| src/modules/education/SchoolLearning.tsx:309 | Часть | pending |
| src/modules/education/SchoolLearning.tsx:309 | : источник издателя | pending |
| src/modules/education/SchoolLearning.tsx:311 | · ISBN | pending |
| src/modules/education/SchoolLearning.tsx:311 | с. | pending |
| src/modules/education/SchoolLearning.tsx:315 | Подтверждённая тема учебника | pending |
| src/modules/education/SchoolLearning.tsx:320 | Выберите любую тему | pending |
| src/modules/education/SchoolLearning.tsx:323 | Часть | pending |
| src/modules/education/SchoolLearning.tsx:335 | Для этого издания точная структура ещё не подтверждена. Вы можете выбрать государственную программу, ввести тему или сохранить личное оглавление. Чужой учебник не подставляется автоматически. | pending |
| src/modules/education/SchoolLearning.tsx:345 | 11 класс · Қазақ тілі мен әдебиеті · обучение не на казахском языке. | pending |
| src/modules/education/SchoolLearning.tsx:353 | №399, приложение 84 | pending |
| src/modules/education/SchoolLearning.tsx:355 | . Это программа, не оглавление выбранного учебника. | pending |
| src/modules/education/SchoolLearning.tsx:360 | четверть · | pending |
| src/modules/education/SchoolLearning.tsx:367 | Открыть авторский урок по разделу | pending |
| src/modules/education/SchoolLearning.tsx:372 | — материал ещё готовится | pending |
| src/modules/education/SchoolLearning.tsx:381 | Для этого класса/предмета проверенный программный маршрут ещё не подключён. Программа 11 класса не будет подставлена вместо него. Можно ввести личную тему ниже. | pending |
| src/modules/education/SchoolLearning.tsx:391 | Вставьте оглавление или разрешённый план преподавателя: одна тема на строку, до 200 тем. Оно останется личным и не будет опубликовано. | pending |
| src/modules/education/SchoolLearning.tsx:395 | OCR выполняется локально по вашему запросу. Файлы не отправляются внешним сервисам. Не добавляйте имена учеников и другие персональные данные. | pending |
| src/modules/education/SchoolLearning.tsx:400 | Источник личного плана | pending |
| src/modules/education/SchoolLearning.tsx:410 | Моё оглавление | pending |
| src/modules/education/SchoolLearning.tsx:411 | План преподавателя | pending |
| src/modules/education/SchoolLearning.tsx:416 | Разрешённый текстовый файл (.txt, UTF-8) | pending |
| src/modules/education/SchoolLearning.tsx:424 | Текстовый файл должен быть меньше 100 КБ. | pending |
| src/modules/education/SchoolLearning.tsx:432 | Проверить и исправить темы | pending |
| src/modules/education/SchoolLearning.tsx:449 | Не более 200 тем, до 500 символов каждая. | pending |
| src/modules/education/SchoolLearning.tsx:456 | Подтвердить личную структуру | pending |
| src/modules/education/SchoolLearning.tsx:460 | Текущая тема личного плана | pending |
| src/modules/education/SchoolLearning.tsx:469 | Выберите тему | pending |
| src/modules/education/SchoolLearning.tsx:480 | Выбрано: | pending |
| src/modules/education/SchoolLearning.tsx:480 | . Это личная тема, а не подтверждённый номер учебника. Проверьте предложенное сопоставление и подтвердите запуск отдельной кнопкой. | pending |
| src/modules/education/SchoolLearning.tsx:488 | Указать тему вручную, в том числе №25 | pending |
| src/modules/education/SchoolLearning.tsx:490 | Название текущей темы | pending |
| src/modules/education/SchoolLearning.tsx:498 | Если номер не подтверждён, необходимо название. Предыдущие темы не засчитываются и не блокируют старт. | pending |
| src/modules/education/SchoolLearning.tsx:503 | Личная тема: | pending |
| src/modules/education/SchoolLearning.tsx:503 | . Подтвердите предложенный материал только если он подходит по содержанию. | pending |
| src/modules/education/SchoolLearning.tsx:511 | Класс: | pending |
| src/modules/education/SchoolLearning.tsx:511 | ; предмет: | pending |
| src/modules/education/SchoolLearning.tsx:511 | . Сопоставление по точному названию или проверяемому словарю псевдонимов, не AI. | pending |
| src/modules/education/SchoolLearning.tsx:524 | Сформировать урок: | pending |
| src/modules/education/SchoolLearning.tsx:529 | Достаточного подтверждённого материала для этой темы нет. По одному номеру урок не подменяется. Ближайшие доступные темы этого класса: | pending |
| src/modules/education/SchoolLearning.tsx:556 | Подготовленный материал TIL (выбор вручную) | pending |
| src/modules/education/SchoolLearning.tsx:558 | Не подменять мою тему | pending |
| src/modules/education/SchoolLearning.tsx:561 | класс | pending |
| src/modules/education/SchoolLearning.tsx:570 | Открытый школьный урок | pending |
| src/modules/education/SchoolLearning.tsx:582 | · 35–45 МИНУТ | pending |
| src/modules/education/SchoolLearning.tsx:592 | Цели, источник и ограничения проверки | pending |
| src/modules/education/SchoolLearning.tsx:606 | Ниже — авторское сопоставление с целями программы, ожидающее методической проверки, не официальная привязка издателя. | pending |
| src/modules/education/SchoolLearning.tsx:628 | TIL lesson introduction | pending |
| src/modules/education/SchoolLearning.tsx:637 | Тірек білім / Recommended supports: | pending |
| src/modules/education/SchoolLearning.tsx:640 | . Бұл — ұсыныс, бастауға шектеу емес. | pending |
| src/modules/education/SchoolLearning.tsx:645 | 1. Мақсат пен тірек сөздер | pending |
| src/modules/education/SchoolLearning.tsx:660 | 2. Оқылым | pending |
| src/modules/education/SchoolLearning.tsx:662 | 3. Тілдік бағдар | pending |
| src/modules/education/SchoolLearning.tsx:666 | Үлгілер мен жиі қателер | pending |
| src/modules/education/SchoolLearning.tsx:673 | Қатені түсіну | pending |
| src/modules/education/SchoolLearning.tsx:683 | 4. Диалог және тыңдалымға дайындық | pending |
| src/modules/education/SchoolLearning.tsx:689 | Аудио дайын емес. Қаласаңыз, серіктесіңіз мәтінді оқысын: мәтінді жасырып, екі негізгі ойды жазып алыңыз. Оқып орындау тыңдалым нәтижесі ретінде бағаланбайды. | pending |
| src/modules/education/SchoolLearning.tsx:700 | 5. Түсіну және қосымша жаттығулар | pending |
| src/modules/education/SchoolLearning.tsx:703 | Қосымша септік/үндестік тапсырмалары — тірек білімді қайталау, оқу мақсаттарының толық бағалауы емес. | pending |
| src/modules/education/SchoolLearning.tsx:713 | Жауап таңда | pending |
| src/modules/education/SchoolLearning.tsx:734 | Жауаптарды тексеру | pending |
| src/modules/education/SchoolLearning.tsx:738 | Осы нұсқада: | pending |
| src/modules/education/SchoolLearning.tsx:738 | . Бұл — тек жабық тапсырмалар нәтижесі. | pending |
| src/modules/education/SchoolLearning.tsx:750 | Жаңа қосымша нұсқа | pending |
| src/modules/education/SchoolLearning.tsx:752 | 6. Жазылым | pending |
| src/modules/education/SchoolLearning.tsx:755 | Жазбаша жұмыс | pending |
| src/modules/education/SchoolLearning.tsx:763 | 7. Айтылым | pending |
| src/modules/education/SchoolLearning.tsx:766 | Айтылым жоспары / өз рефлексияң | pending |
| src/modules/education/SchoolLearning.tsx:775 | Үлгі және өзін-өзі бағалау | pending |
| src/modules/education/SchoolLearning.tsx:782 | Нақты тезис пен екі дәлел бар ма? | pending |
| src/modules/education/SchoolLearning.tsx:783 | Дерек пен жеке пікірді ажыраттым ба? | pending |
| src/modules/education/SchoolLearning.tsx:784 | Тілдік үлгіні орынды қолдандым ба? | pending |
| src/modules/education/SchoolLearning.tsx:785 | Басқа көзқарасты құрметтедім бе? | pending |
| src/modules/education/SchoolLearning.tsx:790 | Үлгі — жалғыз дұрыс жауап емес. Ашық жұмысты мұғалімге тексерткен дұрыс. | pending |
| src/modules/education/SchoolLearning.tsx:796 | 8. Түзету және қайталау | pending |
| src/modules/education/SchoolLearning.tsx:817 | Жұмысты аяқтадым — сақтау | pending |
| src/modules/education/SchoolLearning.tsx:820 | Сақтау үшін жабық тапсырмаларды түзетіп, жазбаша жұмыс (кемінде | pending |
| src/modules/education/SchoolLearning.tsx:822 | таңба) және айтылым жоспарын (кемінде 30 таңба) толтырыңыз. Бұл техникалық толықтық шарты ғана; тіл сапасына автоматты баға қойылмайды. Алдыңғы сабақтар автоматты түрде аяқталмайды. | pending |
| src/modules/education/SchoolLearning.tsx:828 | Lesson Factory: опоры и целевая практика | pending |
| src/modules/education/SchoolLearning.tsx:830 | Единая база знаний · | pending |
| src/modules/education/SchoolLearning.tsx:830 | · методическая проверка ожидается. Опоры — рекомендации, а не блокировка темы. Оригинальный текст переиспользован, не считается новым произведением при каждой сборке. | pending |
| src/modules/education/SchoolLearning.tsx:845 | В выполненных дополнительных заданиях есть ошибки: | pending |
| src/modules/education/SchoolLearning.tsx:856 | Практика по найденным ошибкам | pending |
| src/modules/education/SchoolLearning.tsx:866 | Вернуться к опорам текущей темы | pending |
| src/modules/education/SchoolLearning.tsx:876 | Выберите ответ | pending |
| src/modules/education/SchoolLearning.tsx:899 | Другие целевые задания | pending |
| src/modules/education/SourceContents.tsx:18 | Publisher contents metadata | pending |
| src/modules/education/SourceContents.tsx:21 | Баспа көзінен алынған мазмұн \| Оглавление из источника издателя \| Contents extracted from publisher source | pending |
| src/modules/education/SourceContents.tsx:28 | 9 бөлім, 36 тақырып атауы. Бұл — мазмұн метадерегі, толық жылдық оқу курсы емес. Тәуелсіз тексеру, ресми мақсаттарға сәйкестік және қазіргі қолданыс растауы әлі жоқ. Бет нөмірі сабақ нөмірі емес. \| 9 разделов, 36 заголовков. Это метаданные оглавления, а не полный годовой курс. Независимая проверка, сопоставление официальных целей и актуального допуска ещё не выполнены. Номер страницы — не номер урока. \| 9 sections, 36 headings. Contents metadata is not a full-year learning course. Independent review, official-objective alignment and current admission remain unverified. Page numbers are not lesson numbers. | pending |
| src/modules/education/SourceContents.tsx:35 | · ISBN | pending |
| src/modules/education/SourceContents.tsx:43 | Баспаның ашық EPUB дереккөзі \| Открытый EPUB издателя \| Publisher's public EPUB source | pending |
| src/modules/education/SourceContents.tsx:58 | бет \| стр. \| p. | pending |
| src/modules/education/SourceContents.tsx:65 | Қосымша дағды жаттығуы (тақырыпты алмастырмайды) \| Дополнительная тренировка навыка (не замена темы) \| Supplemental skill practice (not a topic replacement) | pending |
| src/modules/education/SourceContents.tsx:86 | Reused supplemental material | pending |
| src/modules/education/SourceContents.tsx:88 | Бұрынғы авторлық сабақ қайта қолданылды. Бұл оқулық мәтіні де, дәл осы тақырыптың толық баламасы да емес. \| Повторно используется существующий авторский урок. Это не текст учебника и не полный эквивалент выбранной темы. \| Reuses an existing original lesson. It is neither textbook text nor a complete equivalent of this topic. | pending |
| src/modules/education/TextbookWorkspace.tsx:51 | Сохранённая история не распознана; она не перезаписана. | pending |
| src/modules/education/TextbookWorkspace.tsx:54 | История недоступна в этом браузере. | pending |
| src/modules/education/TextbookWorkspace.tsx:63 | Не удалось сохранить историю. Не закрывайте страницу до копирования заметок. | pending |
| src/modules/education/TextbookWorkspace.tsx:73 | Не удалось сохранить выбранный учебник. | pending |
| src/modules/education/TextbookWorkspace.tsx:113 | Учебники и школьная тема | pending |
| src/modules/education/TextbookWorkspace.tsx:115 | КАТАЛОГ / ЛИЧНАЯ ТРАЕКТОРИЯ | pending |
| src/modules/education/TextbookWorkspace.tsx:117 | Ваш учебник. Ваша точка старта. | pending |
| src/modules/education/TextbookWorkspace.tsx:120 | 91 запись из редакции перечня №216 от 14.07.2026. Каталог частичный: другие языки обучения ещё не сверены. Для «Тіл-Байрақ», 11 класс, доступны подтверждённые темы обеих частей и авторские уроки; полное оглавление ещё не получено. Обложки не воспроизводятся без разрешения правообладателя. Карточка книги не означает наличие курса. | pending |
| src/modules/education/TextbookWorkspace.tsx:128 | Поиск по автору, названию, издательству | pending |
| src/modules/education/TextbookWorkspace.tsx:136 | Класс каталога | pending |
| src/modules/education/TextbookWorkspace.tsx:138 | Класс каталога | pending |
| src/modules/education/TextbookWorkspace.tsx:142 | Все классы | pending |
| src/modules/education/TextbookWorkspace.tsx:149 | Предмет каталога | pending |
| src/modules/education/TextbookWorkspace.tsx:151 | Все предметы | pending |
| src/modules/education/TextbookWorkspace.tsx:160 | Язык обучения каталога | pending |
| src/modules/education/TextbookWorkspace.tsx:162 | Все проверенные | pending |
| src/modules/education/TextbookWorkspace.tsx:163 | Қазақша | pending |
| src/modules/education/TextbookWorkspace.tsx:164 | Русский | pending |
| src/modules/education/TextbookWorkspace.tsx:168 | Направление | pending |
| src/modules/education/TextbookWorkspace.tsx:170 | Все направления | pending |
| src/modules/education/TextbookWorkspace.tsx:171 | Общее | pending |
| src/modules/education/TextbookWorkspace.tsx:172 | Общественно-гуманитарное | pending |
| src/modules/education/TextbookWorkspace.tsx:173 | Естественно-математическое | pending |
| src/modules/education/TextbookWorkspace.tsx:178 | Найдено: | pending |
| src/modules/education/TextbookWorkspace.tsx:183 | Результаты поиска учебников | pending |
| src/modules/education/TextbookWorkspace.tsx:188 | КЛАСС · | pending |
| src/modules/education/TextbookWorkspace.tsx:211 | Официальный перечень | pending |
| src/modules/education/TextbookWorkspace.tsx:220 | Страница издательства | pending |
| src/modules/education/TextbookWorkspace.tsx:237 | Какую тему вы сейчас проходите в школе? | pending |
| src/modules/education/TextbookWorkspace.tsx:240 | Выбран: | pending |
| src/modules/education/TextbookWorkspace.tsx:240 | класс · | pending |
| src/modules/education/TextbookWorkspace.tsx:244 | Пока оглавление этой редакции не проверено, укажите школьную тему самостоятельно. Мы не подменяем её общей последовательностью. | pending |
| src/modules/education/TextbookWorkspace.tsx:249 | Четверть текущей темы | pending |
| src/modules/education/TextbookWorkspace.tsx:260 | Раздел | pending |
| src/modules/education/TextbookWorkspace.tsx:268 | Номер темы | pending |
| src/modules/education/TextbookWorkspace.tsx:278 | Страница | pending |
| src/modules/education/TextbookWorkspace.tsx:288 | Название или описание темы | pending |
| src/modules/education/TextbookWorkspace.tsx:301 | Начать с этой темы | pending |
| src/modules/education/TextbookWorkspace.tsx:308 | Не знаю, помогите определить | pending |
| src/modules/education/TextbookWorkspace.tsx:313 | Откройте последнюю запись в тетради или страницу учебника, с которой работает класс. Впишите номер, страницу или несколько слов. Можно начать самостоятельную тему сейчас и уточнить школьную позицию позже. Автоматическое определение по описанию пока недоступно. | pending |
| src/modules/education/TextbookWorkspace.tsx:323 | Текущая школьная позиция | pending |
| src/modules/education/TextbookWorkspace.tsx:325 | ШКОЛЬНАЯ ПОЗИЦИЯ — НЕ ОЦЕНКА ЗНАНИЙ | pending |
| src/modules/education/TextbookWorkspace.tsx:331 | · четверть | pending |
| src/modules/education/TextbookWorkspace.tsx:334 | Знания: | pending |
| src/modules/education/TextbookWorkspace.tsx:338 | Темы до и после текущей доступны. Предыдущие темы не засчитаны автоматически. Авторские уроки по подтверждённым темам доступны в блоке «Начать учебный урок» выше. Эта запись сама по себе фиксирует позицию, а не запускает урок. | pending |
| src/modules/education/TextbookWorkspace.tsx:344 | Режим работы | pending |
| src/modules/education/TextbookWorkspace.tsx:354 | Самостоятельно | pending |
| src/modules/education/TextbookWorkspace.tsx:355 | Вместе со школой | pending |
| src/modules/education/TextbookWorkspace.tsx:356 | Задания учителя | pending |
| src/modules/education/TextbookWorkspace.tsx:366 | Ранее изучал(а) | pending |
| src/modules/education/TextbookWorkspace.tsx:372 | Хочу повторить | pending |
| src/modules/education/TextbookWorkspace.tsx:381 | Необязательная мини-диагностика | pending |
| src/modules/education/TextbookWorkspace.tsx:387 | Мини-диагностика | pending |
| src/modules/education/TextbookWorkspace.tsx:389 | Две опоры: место и принадлежность | pending |
| src/modules/education/TextbookWorkspace.tsx:392 | Авторская общая практика, не диагностика конкретного учебника. Пропуск означает «нет данных», а не пробел. Результат не подтверждает освоение школьной темы. | pending |
| src/modules/education/TextbookWorkspace.tsx:418 | Выберите ответ | pending |
| src/modules/education/TextbookWorkspace.tsx:422 | Пропустить — нет данных | pending |
| src/modules/education/TextbookWorkspace.tsx:430 | Показать рекомендации | pending |
| src/modules/education/TextbookWorkspace.tsx:446 | Можно повторить: | pending |
| src/modules/education/TextbookWorkspace.tsx:446 | Связь с более ранней темой учебника пока не сверена. Продолжать текущую тему можно сразу. | pending |
| src/modules/education/TextbookWorkspace.tsx:463 | История позиций ( | pending |
| src/modules/education/TextbookWorkspace.tsx:463 | ) — смена книги не удаляет её | pending |
| src/modules/education/TextbookWorkspace.tsx:472 | класс · | pending |
| src/modules/education/TextbookWorkspace.tsx:473 | · четверть | pending |
| src/modules/education/TextbookWorkspace.tsx:481 | История хранится только в этом браузере, без облачной синхронизации. Позиция класса от учителя пока не подключена; задания класса находятся ниже. | pending |
| src/modules/teacher/CloudReview.tsx:101 | Жоба \| Черновик \| Draft | pending |
| src/modules/teacher/CloudReview.tsx:102 | Тексеруді күтуде \| Ожидает проверки \| Pending review | pending |
| src/modules/teacher/CloudReview.tsx:103 | Түзету қажет \| Нужны изменения \| Changes requested | pending |
| src/modules/teacher/CloudReview.tsx:104 | Мақұлданды \| Одобрено \| Approved | pending |
| src/modules/teacher/CloudReview.tsx:105 | Жарияланды \| Опубликовано \| Published | pending |
| src/modules/teacher/CloudReview.tsx:126 | Серверде сақталды. \| Сохранено на сервере. \| Saved on server. | pending |
| src/modules/teacher/CloudReview.tsx:130 | Орындалмады. Кіруді, рөлді, нұсқаны және миграцияларды тексеріп, жаңартыңыз. Өзгерістер жіберілді деп есептемеңіз. \| Не выполнено. Проверьте вход, роль, версию и миграции; обновите данные. Не считайте изменения отправленными. \| Not completed. Check sign-in, role, revision and migrations; refresh. Do not assume changes were submitted. | pending |
| src/modules/teacher/CloudReview.tsx:171 | Server editorial workflow | pending |
| src/modules/teacher/CloudReview.tsx:174 | Серверлік тексеру және жариялау \| Серверная проверка и публикация \| Server review and publication | pending |
| src/modules/teacher/CloudReview.tsx:181 | Жергілікті тексеруден бөлек. Мақұлдау үшін автордан басқа расталған әдіскер; жариялау үшін әкімші қажет. Бұлттық тексеру әлі жүргізілмеді. \| Отдельно от локальной проверки. Для одобрения нужен подтверждённый методист, не автор; для публикации — администратор. Облачная проверка ещё не проведена. \| Separate from local review. Approval requires a verified reviewer other than the author; publication requires an administrator. Cloud acceptance is still pending. | pending |
| src/modules/teacher/CloudReview.tsx:189 | Сервер бапталмаған. \| Сервер не настроен. \| Backend is not configured. | pending |
| src/modules/teacher/CloudReview.tsx:202 | Серверден жаңарту \| Обновить с сервера \| Refresh from server | pending |
| src/modules/teacher/CloudReview.tsx:231 | Ағымдағы жобаны серверге сақтау \| Сохранить текущий черновик на сервер \| Save current draft to server | pending |
| src/modules/teacher/CloudReview.tsx:259 | Қолжетімді материал жоқ. \| Нет доступных материалов. \| No accessible materials. | pending |
| src/modules/teacher/CloudReview.tsx:273 | Әрекет серверде сақталған осы нұсқаға қолданылады. Жергілікті түзетулерді алдымен серверге сақтаңыз. \| Действие относится к этой сохранённой серверной версии. Сначала сохраните локальные правки на сервер. \| Actions apply to this saved server revision. Save local edits to the server first. | pending |
| src/modules/teacher/CloudReview.tsx:280 | Тексеру пікірі \| Комментарий проверки \| Review comment | pending |
| src/modules/teacher/CloudReview.tsx:296 | Нұсқаны тексеру \| Проверка версии \| Revision checks | pending |
| src/modules/teacher/CloudReview.tsx:329 | Тексеруге жіберу \| Передать на серверную проверку \| Submit for server review | pending |
| src/modules/teacher/CloudReview.tsx:345 | Түзетуге қайтару \| Вернуть на доработку \| Request changes | pending |
| src/modules/teacher/CloudReview.tsx:360 | Нұсқаны мақұлдау \| Одобрить версию \| Approve revision | pending |
| src/modules/teacher/CloudReview.tsx:374 | Мақұлданған нұсқаны жариялау \| Опубликовать одобренную версию \| Publish approved revision | pending |
| src/modules/teacher/CloudReview.tsx:394 | Жарияланған өзгермейтін нұсқалар \| Опубликованные неизменяемые версии \| Published immutable versions | pending |
| src/modules/teacher/CloudReview.tsx:415 | Жаңа жоба ретінде көшіру \| Копировать как новый черновик \| Copy as a new draft | pending |
| src/modules/teacher/CloudReview.tsx:424 | Жарияланған материал жоқ. \| Нет опубликованных материалов. \| No published materials. | pending |
| src/modules/teacher/Live.tsx:110 | live.23 | pending |
| src/modules/teacher/Live.tsx:115 | live.23 | pending |
| src/modules/teacher/Live.tsx:235 | TIL · | pending |
| src/modules/teacher/Live.tsx:242 | live.15 | pending |
| src/modules/teacher/Live.tsx:260 | live.16 | pending |
| src/modules/teacher/Live.tsx:269 | live.17 | pending |
| src/modules/teacher/Live.tsx:277 | live.18 | pending |
| src/modules/teacher/Live.tsx:279 | live.19 | pending |
| src/modules/teacher/Live.tsx:287 | TIL LIVE / CLOUD PILOT | pending |
| src/modules/teacher/Live.tsx:289 | live.20 | pending |
| src/modules/teacher/Live.tsx:292 | live.21 | pending |
| src/modules/teacher/Live.tsx:312 | live.22 | pending |
| src/modules/teacher/Live.tsx:324 | live.23 | pending |
| src/modules/teacher/Live.tsx:330 | live.24 | pending |
| src/modules/teacher/Live.tsx:344 | live.25 | pending |
| src/modules/teacher/Live.tsx:366 | live.26 | pending |
| src/modules/teacher/Live.tsx:376 | live.27 | pending |
| src/modules/teacher/Live.tsx:384 | live.28 | pending |
| src/modules/teacher/Live.tsx:462 | live.29 | pending |
| src/modules/teacher/Live.tsx:463 | live.30 | pending |
| src/modules/teacher/Live.tsx:484 | live.31 | pending |
| src/modules/teacher/Live.tsx:505 | live.32 | pending |
| src/modules/teacher/Live.tsx:514 | live.33 | pending |
| src/modules/teacher/Live.tsx:521 | live.34 | pending |
| src/modules/teacher/Live.tsx:523 | live.35 | pending |
| src/modules/teacher/Live.tsx:525 | live.36 | pending |
| src/modules/teacher/Live.tsx:532 | live.37 | pending |
| src/modules/teacher/Live.tsx:537 | live.38 | pending |
| src/modules/teacher/Live.tsx:539 | live.39 | pending |
| src/modules/teacher/Live.tsx:540 | live.40 | pending |
| src/modules/teacher/Live.tsx:565 | CSV ↓ | pending |
| src/modules/teacher/Live.tsx:583 | live.41 | pending |
| src/modules/teacher/PlanImport.tsx:48 | 200 КБ шегі. \| Лимит 200 КБ. \| 200 KB limit. | pending |
| src/modules/teacher/PlanImport.tsx:50 | Бағандар үлгіге дәл сәйкес болуы керек. \| Колонки должны точно соответствовать шаблону. \| Columns must match the template exactly. | pending |
| src/modules/teacher/PlanImport.tsx:55 | Кестені тексеріңіз: бос ұяшық, сан, баған саны немесе тырнақша қате. Ештеңе сақталмады. \| Проверьте таблицу: пустые ячейки, числа, число колонок или кавычки. Ничего не сохранено. \| Check empty cells, numbers, column counts and quotes. Nothing was saved. | pending |
| src/modules/teacher/PlanImport.tsx:66 | Private teaching plan import | pending |
| src/modules/teacher/PlanImport.tsx:69 | ҚМЖ / КТЖ: AI-сыз жеке импорт \| ҚМЖ / КТЖ: приватный импорт без AI \| ҚМЖ / КТЖ: private import without AI | pending |
| src/modules/teacher/PlanImport.tsx:76 | Кестені жергілікті өңдеу. Word/Excel кестесін төмендегі бағандармен TSV ретінде сақтаңыз не көшіріңіз. PDF сканының OCR мәтінін алдымен түзетіп, кестеге келтіріңіз. Жүктеу автоматты түрде жарияламайды және ресми сәйкестікті растамайды. \| Таблица обрабатывается локально. Сохраните или вставьте таблицу Word/Excel как TSV с колонками ниже. OCR скана PDF сначала исправьте и приведите к таблице. Импорт не публикует материал и не подтверждает официальное соответствие. \| Processed locally. Save or paste a Word/Excel table as TSV with the columns below. Correct scanned-PDF OCR and arrange it as a table first. Import neither publishes nor verifies official alignment. | pending |
| src/modules/teacher/PlanImport.tsx:83 | Жоспар түрі \| Тип плана \| Plan type | pending |
| src/modules/teacher/PlanImport.tsx:92 | ҚМЖ | pending |
| src/modules/teacher/PlanImport.tsx:93 | КТЖ | pending |
| src/modules/teacher/PlanImport.tsx:97 | Жоспар атауы \| Название плана \| Plan title | pending |
| src/modules/teacher/PlanImport.tsx:105 | Жоспар сыныбы \| Класс плана \| Plan grade | pending |
| src/modules/teacher/PlanImport.tsx:117 | Жоспардың оқу мақсаты \| Учебная цель плана \| Plan learning objective | pending |
| src/modules/teacher/PlanImport.tsx:131 | Бағандар: Кезең, Мазмұн, Минут. 1–50 кезең; 1–90 минут. \| Колонки: Этап, Содержание, Минуты. 1–50 этапов; 1–90 минут. \| Columns: Stage, Content, Minutes. 1–50 stages; 1–90 minutes. | pending |
| src/modules/teacher/PlanImport.tsx:136 | Бағандар: Тақырып, Мақсат, Сағат, Тоқсан. 1–200 тақырып; тоқсан 1–4. \| Колонки: Тема, Цель, Часы, Четверть. 1–200 тем; четверть 1–4. \| Columns: Topic, Objective, Hours, Quarter. 1–200 topics; quarter 1–4. | pending |
| src/modules/teacher/PlanImport.tsx:143 | TSV файлы (200 КБ) \| Файл TSV (200 КБ) \| TSV file (200 KB) | pending |
| src/modules/teacher/PlanImport.tsx:153 | Тек TSV/TXT, 200 КБ дейін. \| Только TSV/TXT до 200 КБ. \| Only TSV/TXT up to 200 KB. | pending |
| src/modules/teacher/PlanImport.tsx:167 | Файл оқылмады. \| Не удалось прочитать файл. \| Could not read file. | pending |
| src/modules/teacher/PlanImport.tsx:178 | Жоспар кестесі (TSV) \| Таблица плана (TSV) \| Plan table (TSV) | pending |
| src/modules/teacher/PlanImport.tsx:198 | Алдын ала тексеру \| Предпросмотр и проверка \| Preview and validate | pending |
| src/modules/teacher/PlanImport.tsx:218 | Кезеңдер бағаланбайтын оқылым блоктары ретінде импортталады. Тапсырма түрін, жауаптарын және бағалау өлшемдерін редакторда өзіңіз тексеріңіз. \| Этапы импортируются как неоцениваемые блоки чтения. Типы заданий, ответы и критерии проверьте в редакторе. \| Stages import as ungraded reading blocks. Review task types, answer keys and rubrics in the editor. | pending |
| src/modules/teacher/PlanImport.tsx:228 | Растау және редакторда ашу \| Подтвердить и открыть в редакторе \| Confirm and open in editor | pending |
| src/modules/teacher/PlanImport.tsx:237 | Private yearly plan | pending |
| src/modules/teacher/PlanImport.tsx:243 | сағат (импорттағы мән) \| часов (значение из импорта) \| hours (from imported values) | pending |
| src/modules/teacher/PlanImport.tsx:260 | Сәйкес материалды қолмен таңдаңыз \| Выберите подходящий материал вручную \| Manually choose suitable material | pending |
| src/modules/teacher/PlanImport.tsx:297 | Осы құрылғыда сақталды. \| Сохранено на этом устройстве. \| Saved on this device. | pending |
| src/modules/teacher/PlanImport.tsx:305 | Сақталмады: құрылғы жадын тексеріңіз. \| Не сохранено: проверьте хранилище устройства. \| Not saved: check device storage. | pending |
| src/modules/teacher/PlanImport.tsx:314 | КТЖ-ны құрылғыда сақтау \| Сохранить КТЖ на устройстве \| Save КТЖ on device | pending |
| src/modules/teacher/PlanImport.tsx:335 | Кестені экспорттау \| Экспорт таблицы \| Export table | pending |
| src/modules/teacher/PlanImport.tsx:345 | Жойылмады. \| Не удалено. \| Could not delete. | pending |
| src/modules/teacher/PlanImport.tsx:350 | КТЖ-ны құрылғыдан жою \| Удалить КТЖ с устройства \| Delete КТЖ from device | pending |
| src/modules/teacher/ReviewPanel.tsx:37 | Тексеру тарихы танылмады / История проверки не распознана | pending |
| src/modules/teacher/ReviewPanel.tsx:54 | Материалды тексеру | pending |
| src/modules/teacher/ReviewPanel.tsx:56 | Әдістемелік тексеру / Методическая проверка / Editorial review | pending |
| src/modules/teacher/ReviewPanel.tsx:59 | Жергілікті жұмыс үдерісі: редактор мәтінді жоғарыда түзетеді. Бұл белгі мұғалімнің расталған қолтаңбасы емес және материалды жарияламайды. / Локальная проверка не подтверждает личность преподавателя и не публикует материал. Облачное одобрение требует настроенной БД и подтверждённой роли. | pending |
| src/modules/teacher/ReviewPanel.tsx:67 | Пікір / Замечания / Comments | pending |
| src/modules/teacher/ReviewPanel.tsx:107 | Мұғалімге экспорт / Экспорт для преподавателя (Markdown) | pending |
| src/modules/teacher/ReviewPanel.tsx:120 | Тарихты экспорттау / Экспорт истории (JSON) | pending |
| src/modules/teacher/ReviewPanel.tsx:126 | v | pending |
| src/modules/teacher/ReviewPanel.tsx:130 | Нұсқа / Снимок версии | pending |
| src/modules/teacher/Studio.tsx:77 | studio.42 | pending |
| src/modules/teacher/Studio.tsx:79 | studio.43 | pending |
| src/modules/teacher/Studio.tsx:95 | studio.44 | pending |
| src/modules/teacher/Studio.tsx:102 | TIL / TEACHER STUDIO / LOCAL DRAFTS | pending |
| src/modules/teacher/Studio.tsx:104 | studio.45 | pending |
| src/modules/teacher/Studio.tsx:106 | studio.46 | pending |
| src/modules/teacher/Studio.tsx:113 | studio.47 | pending |
| src/modules/teacher/Studio.tsx:116 | studio.48 | pending |
| src/modules/teacher/Studio.tsx:129 | studio.49 | pending |
| src/modules/teacher/Studio.tsx:158 | Source lesson | pending |
| src/modules/teacher/Studio.tsx:180 | studio.50 | pending |
| src/modules/teacher/Studio.tsx:190 | v | pending |
| src/modules/teacher/Studio.tsx:213 | studio.51 | pending |
| src/modules/teacher/Studio.tsx:223 | studio.52 | pending |
| src/modules/teacher/Studio.tsx:240 | studio.53 | pending |
| src/modules/teacher/Studio.tsx:288 | Remove block | pending |
| src/modules/teacher/Studio.tsx:305 | studio.54 | pending |
| src/modules/teacher/Studio.tsx:307 | studio.55 | pending |
| src/modules/teacher/Studio.tsx:308 | studio.56 | pending |
| src/modules/teacher/Studio.tsx:327 | studio.57 | pending |
| src/modules/teacher/Studio.tsx:350 | studio.58 | pending |
| src/modules/teacher/Studio.tsx:373 | studio.59 | pending |
| src/modules/teacher/Studio.tsx:416 | studio.60 | pending |
| src/modules/teacher/Studio.tsx:429 | studio.61 | pending |
| src/modules/teacher/Studio.tsx:433 | studio.62 | pending |
| src/modules/teacher/Studio.tsx:443 | studio.63 | pending |
| src/modules/teacher/Studio.tsx:459 | studio.64 | pending |
| src/modules/teacher/Studio.tsx:465 | Local lesson version history | pending |
| src/modules/teacher/Studio.tsx:512 | studio.65 | pending |
| src/modules/teacher/Studio.tsx:515 | studio.66 | pending |
| src/modules/teacher/Studio.tsx:521 | Source TXT | pending |
| src/modules/teacher/Studio.tsx:534 | studio.67 | pending |
| src/modules/teacher/Studio.tsx:562 | studio.68 | pending |
| src/modules/teacher/Studio.tsx:572 | studio.69 | pending |
| src/modules/teacher/Studio.tsx:578 | studio.70 | pending |

## src/lib/product-i18n.ts

```typescript
import type { Locale } from "./i18n";
export const strings = {
  schoolNav: ["Education", "Образование", "Білім"],
  studioNav: ["Teacher Studio", "Студия преподавателя", "Мұғалім студиясы"],
  liveNav: ["Join a lesson", "Подключиться к уроку", "Сабаққа қосылу"],
  guest: ["Guest", "Гость", "Қонақ"],
  navigation: ["Navigation", "Навигация", "Бөлімдер"],
  headline: [
    "Open Kazakhstan through its language.",
    "Открой Казахстан через его язык.",
    "Қазақстанды тілі арқылы таны.",
  ],
  intro: [
    "Words that connect us. Places that inspire us. A space for learning, in life and in the classroom.",
    "Слова, которые сближают. Места, которые вдохновляют. Пространство для обучения — в жизни и в классе.",
    "Жақындастыратын сөздер. Шабыт беретін мекендер. Өмірде және сыныпта білім алуға арналған орта.",
  ],
  choose: [
    "Find your direction",
    "Выберите своё направление",
    "Бағытыңызды таңдаңыз",
  ],
  explore: [
    "Kazakh for everyday life",
    "Казахский для жизни",
    "Өмірге қажет қазақ тілі",
  ],
  exploreDesc: [
    "For travel, new beginnings and conversations that matter. Start with your first Сәлем.",
    "Для путешествий, переезда и настоящих разговоров. Начните с первого «Сәлем».",
    "Саяхатқа, жаңа ортаға және күнделікті әңгімеге. Алғашқы «Сәлемнен» бастаңыз.",
  ],
  education: ["Kazakh at school", "Казахский в школе", "Мектептегі қазақ тілі"],
  educationDesc: [
    "Your topics, your pace. Organise a personal study plan and practise four language skills.",
    "Ваши темы, ваш темп. Составьте личный план и развивайте четыре языковых навыка.",
    "Өз тақырыбыңыз, өз қарқыныңыз. Жеке жоспар құрып, төрт тілдік дағдыны дамытыңыз.",
  ],
  teacher: ["I’m a teacher", "Я преподаватель", "Мен мұғаліммін"],
  studioDesc: [
    "An editorial workspace for original lesson drafts. Cloud publishing requires a verified teacher account.",
    "Рабочее пространство для авторских уроков. Облачная публикация требует подтверждённого аккаунта преподавателя.",
    "Авторлық сабақтар әзірлейтін жұмыс ортасы. Жариялау үшін мұғалімнің расталған тіркелгісі қажет.",
  ],
  preview: ["Try a lesson", "Попробовать урок", "Сабақты байқап көру"],
  account: ["Account", "Аккаунт", "Тіркелгі"],
  local: [
    "Local mode · this browser",
    "Локальный режим · этот браузер",
    "Жергілікті режим · осы браузер",
  ],
  culture: [
    "Explore Kazakhstan",
    "Знакомство с Казахстаном",
    "Қазақстанды таны",
  ],
  method: [
    "Understand. Apply. Revisit.",
    "Понять. Применить. Повторить.",
    "Түсіну. Қолдану. Қайталау.",
  ],
  methodDesc: [
    "Meet language in a real situation. Build a response. Return to what needs practice — without points, penalties or comparison.",
    "Знакомьтесь с языком в жизненной ситуации. Пробуйте ответить. Возвращайтесь к сложному — без очков, наказаний и соревнований.",
    "Тілді өмірлік жағдаятта үйреніңіз. Жауап беріп көріңіз. Қиын тұстарды ұпайсыз, жазасыз және жарыссыз қайталаңыз.",
  ],
  back: ["Back", "Назад", "Артқа"],
  save: ["Save", "Сохранить", "Сақтау"],
  privacy: ["Privacy", "Конфиденциальность", "Құпиялылық"],
  terms: ["Terms & content", "Условия и материалы", "Шарттар мен материалдар"],
  autoWords: [
    "Automatically add encountered words to my notebook",
    "Автоматически сохранять изученные слова в личный словарь",
    "Үйренген сөздерді жеке сөздікке автоматты сақтау",
  ],
  noPractice: [
    "No learning history yet. Complete a lesson first; practice will use its words.",
    "Пока нет истории обучения. Пройдите урок — практика будет основана на его словах.",
    "Оқу тарихы әлі жоқ. Алдымен сабақ өтіңіз: жаттығулар сол сөздерге негізделеді.",
  ],
  errors: [
    "Recommended because of recent difficulties",
    "Рекомендуется из-за недавних ошибок",
    "Соңғы қателерге байланысты ұсынылды",
  ],
  due: [
    "These words are due for spaced repetition",
    "Пришло время интервального повторения этих слов",
    "Бұл сөздерді аралықпен қайталау уақыты келді",
  ],
  voluntary: [
    "Optional practice of previously encountered material",
    "Добровольное повторение знакомого материала",
    "Бұрын үйренген материалды өз еркімен қайталау",
  ],
} as const;
export type ProductKey = keyof typeof strings;
export function p(locale: Locale, key: ProductKey): string {
  return strings[key][locale === "en" ? 0 : locale === "ru" ? 1 : 2];
}

```

## src/lib/editorial-i18n.ts

```typescript
import type { Locale } from "./i18n";
// Editorial translations, not independently linguistically approved.
export const editorialStrings = {
  "school.0": [
    "Could not save the plan. Check browser storage.",
    "Не удалось сохранить план. Освободите место в браузере.",
    "Жоспар сақталмады. Браузер жадынан орын босатыңыз.",
  ],
  "school.1": [
    "A personal study planner, not an official school curriculum. A partial metadata catalogue and grade 11 pilot are available below. Enter a topic with your teacher. Selecting a grade saves your preference; it does not imply a complete grade-specific course.",
    "Личный учебный план, не официальная школьная программа. Ниже доступен частичный каталог метаданных и пилот 11 класса. Укажите тему вручную с преподавателем. Выбор класса сохраняет предпочтения, но не означает наличие готового курса для этого класса.",
    "Бұл — жеке оқу жоспары, ресми мектеп бағдарламасы емес. Төменде ішінара оқулық каталогы мен авторлық оқу материалдары бар. Тақырыпты мұғаліммен бірге көрсетіңіз. Сыныпты таңдау сол сыныпқа толық курс дайын дегенді білдірмейді.",
  ],
  "school.2": [
    "Replace tasks? Existing responses will be lost.",
    "Заменить задания? Существующие ответы будут потеряны.",
    "Тапсырмаларды ауыстырасыз ба? Бұрынғы жауаптар жойылады.",
  ],
  "school.3": ["Grade", "Класс", "Сынып"],
  "school.4": ["Instruction language", "Язык обучения", "Оқыту тілі"],
  "school.5": ["Other", "Другой", "Басқа"],
  "school.6": ["Subject", "Предмет", "Пән"],
  "school.7": ["Quarter", "Четверть", "Тоқсан"],
  "school.8": [
    "Textbook and edition (optional, manual entry)",
    "Учебник и издание (необязательно, ручной ввод)",
    "Оқулық пен басылым (міндетті емес, қолмен енгізіледі)",
  ],
  "school.9": [
    "Teacher-provided topic",
    "Тема от преподавателя",
    "Мұғалім берген тақырып",
  ],
  "school.10": [
    "Create a self-study plan",
    "Создать план самостоятельной работы",
    "Өзіндік жұмыс жоспарын құру",
  ],
  "school.11": [
    "Four skills / Self-assessment",
    "Четыре навыка / Самооценка",
    "Төрт дағды / Өзіндік бағалау",
  ],
  "school.12": ["Completed", "Выполнено", "Орындалды"],
  "school.13": [
    "Your response / discussion notes",
    "Ваш ответ / заметки для обсуждения",
    "Жауабыңыз / талқылауға арналған жазба",
  ],
  "school.14": [
    "These are original self-study task frameworks. Texts and audio must be selected with a teacher. Spoken language is not automatically assessed.",
    "Задания являются авторскими рамками самостоятельной работы. Тексты и аудио подбираются с преподавателем. Автоматическая оценка устной речи не производится.",
    "Бұл тапсырмалар — өзіндік жұмысқа арналған авторлық үлгілер. Мәтін мен аудионы мұғаліммен бірге таңдаңыз. Айтылым автоматты бағаланбайды.",
  ],
  "live.15": [
    "Waiting for the lesson",
    "Ожидаем начала занятия",
    "Сабақтың басталуын күтеміз",
  ],
  "live.16": ["Participants", "Участников", "Қатысушылар"],
  "live.17": [
    "Exit presentation",
    "Выйти из презентации",
    "Таныстырылымнан шығу",
  ],
  "live.18": ["Live lessons", "Интерактивные занятия", "Интерактивті сабақтар"],
  "live.19": [
    "Requires Supabase and the rooms migration. No room is created and no participants are simulated in local mode.",
    "Нужны Supabase и миграция комнат. В этом режиме комната не создаётся и подключения учеников не имитируются.",
    "Supabase пен бөлмелер миграциясы қажет. Бұл режимде бөлме жасалмайды, оқушылардың қосылуы көрсетілмейді.",
  ],
  "live.20": ["Live lesson", "Интерактивное занятие", "Интерактивті сабақ"],
  "live.21": [
    "Sign-in required. Private Realtime invalidations; authoritative state is read from the database. A 30-second fallback runs only while disconnected. Reconnect after a network interruption to recover the current task. Codes expire after 4 hours.",
    "Вход обязателен. Защищённые уведомления Realtime; состояние повторно читается из БД. При отсутствии соединения — резервный опрос раз в 30 секунд. Вернитесь после обрыва сети — текущее задание восстановится. Код действует 4 часа.",
    "Жүйеге кіру қажет. Realtime хабарламалары қорғалған; күйі дерекқордан қайта оқылады. Байланыс болмаса, әр 30 секундта тексеріледі. Желі қалпына келгенде ағымдағы кезең қайта жүктеледі.",
  ],
  "live.22": [
    "Create room from reviewed lesson",
    "Создать комнату из проверенного урока",
    "Тексерілген сабақтан бөлме құру",
  ],
  "live.23": [
    "Code invalid, expired or join attempt limit reached.",
    "Код недействителен, истёк или превышен лимит попыток.",
    "Код жарамсыз, мерзімі өткен немесе әрекет саны шектен асты.",
  ],
  "live.24": ["Lesson code", "Код занятия", "Сабақ коды"],
  "live.25": ["Join", "Подключиться", "Қосылу"],
  "live.26": ["Presentation mode", "Режим доски", "Тақта режимі"],
  "live.27": ["Join QR code", "QR подключения", "Қосылу QR-коды"],
  "live.28": ["Participants", "Участников", "Қатысушылар"],
  "live.29": ["Pause answers", "Остановить ответы", "Жауап қабылдауды тоқтату"],
  "live.30": ["Open answers", "Открыть ответы", "Жауап қабылдауды ашу"],
  "live.31": ["Finish", "Завершить", "Аяқтау"],
  "live.32": ["Your response", "Ваш ответ", "Жауабыңыз"],
  "live.33": ["Submit", "Отправить", "Жіберу"],
  "live.34": [
    "Response saved. Wait for your teacher.",
    "Ответ сохранён. Ожидайте преподавателя.",
    "Жауап сақталды. Мұғалімді күтіңіз.",
  ],
  "live.35": [
    "Waiting for the lesson to start.",
    "Ожидаем начала занятия.",
    "Сабақтың басталуын күтеміз.",
  ],
  "live.36": [
    "Answers are closed.",
    "Приём ответов закрыт.",
    "Жауап қабылдау жабық.",
  ],
  "live.37": [
    "Class results — aggregates only",
    "Результаты класса — только агрегаты",
    "Сынып нәтижесі — тек жиынтық дерек",
  ],
  "live.38": ["responses", "ответов", "жауап"],
  "live.39": [
    "met the defined criterion",
    "по заданному критерию",
    "берілген өлшем бойынша",
  ],
  "live.40": ["ungraded", "без автоматической оценки", "автоматты бағалаусыз"],
  "live.41": [
    "Leave room view",
    "Выйти из просмотра комнаты",
    "Бөлмені қараудан шығу",
  ],
  "studio.42": [
    "Draft saved in this browser. Not published.",
    "Черновик сохранён в этом браузере. Не опубликован.",
    "Жоба осы браузерде сақталды. Жарияланған жоқ.",
  ],
  "studio.43": [
    "Storage is full. Export JSON.",
    "Хранилище переполнено. Экспортируйте JSON.",
    "Жад толып қалды. JSON файлын экспорттаңыз.",
  ],
  "studio.44": ["Back to editor", "Вернуться к редактору", "Редакторға оралу"],
  "studio.45": [
    "Space to teach.",
    "Пространство преподавателя.",
    "Мұғалімнің жұмыс кеңістігі.",
  ],
  "studio.46": [
    "The local editor is open for exploration; it does not grant teacher permissions. Publishing, classes and AI require a server-verified role. No simulated students or results.",
    "Локальный редактор доступен для ознакомления, но не выдаёт преподавательских прав. Публикация, классы и ИИ требуют подтверждения роли на сервере. Никаких фиктивных учеников и результатов.",
    "Жергілікті редакторды байқап көруге болады, бірақ ол мұғалім құқығын бермейді. Жариялау, сыныптар және AI үшін серверде рөлді растау қажет. Жалған оқушы не нәтиже көрсетілмейді.",
  ],
  "studio.47": ["New lesson", "Новый урок", "Жаңа сабақ"],
  "studio.48": ["Import JSON", "Импорт JSON", "JSON импорттау"],
  "studio.49": [
    "Invalid lesson schema.",
    "Файл не соответствует схеме урока.",
    "Файл сабақ схемасына сәйкес емес.",
  ],
  "studio.50": [
    "My local library",
    "Моя локальная библиотека",
    "Жеке жергілікті кітапханам",
  ],
  "studio.51": ["Title", "Тема", "Тақырып"],
  "studio.52": ["Grade", "Класс", "Сынып"],
  "studio.53": [
    "Learning objectives",
    "Образовательные цели",
    "Оқу мақсаттары",
  ],
  "studio.54": ["Heading", "Заголовок", "Атауы"],
  "studio.55": [
    "Material / instruction",
    "Материал / инструкция",
    "Материал / нұсқаулық",
  ],
  "studio.56": [
    "Explanation and rubric",
    "Объяснение и критерии",
    "Түсіндіру және өлшемдер",
  ],
  "studio.57": [
    "Accepted answers, one per line. Empty = no automatic grading.",
    "Допустимые ответы, по одному на строке. Пусто — без автоматической оценки.",
    "Қабылданатын жауаптар: әр жолға бір жауап. Бос болса, автоматты бағаланбайды.",
  ],
  "studio.58": ["Skill", "Навык", "Дағды"],
  "studio.59": ["Minutes", "Минуты", "Минут"],
  "studio.60": ["Add block", "Добавить блок", "Блок қосу"],
  "studio.61": [
    "I reviewed the material (local label, not publication)",
    "Я проверил материал (локальная отметка, не публикация)",
    "Материалды тексердім (жергілікті белгі, жариялау емес)",
  ],
  "studio.62": ["Save version", "Сохранить версию", "Нұсқаны сақтау"],
  "studio.63": ["Preview", "Предпросмотр", "Алдын ала қарау"],
  "studio.64": ["Export JSON", "Экспорт JSON", "JSON экспорттау"],
  "studio.65": [
    "AI assistant / source plan",
    "ИИ-ассистент / исходный план",
    "AI көмекшісі / бастапқы жоспар",
  ],
  "studio.66": [
    "Paste text or TXT up to 200 KB. Do not upload student personal data. PDF, DOCX and OCR are not supported yet. AI needs a configured server function and a verified teacher role.",
    "Текст и TXT до 200 КБ. Не загружайте персональные данные учеников. PDF, DOCX и OCR пока не поддерживаются. ИИ доступен только после настройки серверной функции и подтверждения роли.",
    "Мәтін не 200 КБ-қа дейінгі TXT файлы. Оқушының жеке деректерін жүктемеңіз. Бұл өрісте PDF, DOCX және OCR қолдау таппайды. AI серверлік функция бапталып, рөл расталғанда ғана қолжетімді.",
  ],
  "studio.67": [
    "Plan without personal data",
    "План без персональных данных",
    "Жеке дерексіз жоспар",
  ],
  "studio.68": [
    "AI draft: review every block before use.",
    "ИИ-черновик: проверьте каждый блок перед использованием.",
    "AI жобасы: қолданар алдында әр блокты тексеріңіз.",
  ],
  "studio.69": ["Generate AI draft", "Создать ИИ-черновик", "AI жобасын құру"],
  "studio.70": [
    "Drafts stay on this device. Export JSON for backup.",
    "Черновики хранятся на устройстве. Экспортируйте JSON для резервного копирования.",
    "Жобалар құрылғыда сақталады. Сақтық көшірме үшін JSON экспорттаңыз.",
  ],
} as const;
export function editorialText(
  locale: Locale,
  key: keyof typeof editorialStrings,
): string {
  return editorialStrings[key][locale === "en" ? 0 : locale === "ru" ? 1 : 2];
}

```

## src/lib/i18n.ts

```typescript
export type Locale = "en" | "ru" | "kk";

export const dict = {
  en: {
    howItWorks: "How it works",
    course: "The course",
    whyKz: "Why Kazakh?",
    login: "Log in",
    startFree: "Start learning for free",
    heroKicker: "TIL · LEARN Kazakh",
    hero1: "A new language.",
    hero2: "A whole new world.",
    heroSub:
      "Discover Kazakh through real conversations, small daily lessons and the culture behind every word.",
    tryLesson: "Try a 2-minute lesson",
    heroLine: "From your first Сәлем to real conversations.",
    livingTitle: "Kazakh is a living language",
    livingSub:
      "Tap a phrase. Hear it. Use it today — at the базар, on campus, at someone's дастарқан.",
    methodTitle: "How TIL teaches",
    methodSub:
      "No memorizing lonely word lists. Every word arrives inside a moment you might actually live.",
    m1t: "Learn words in context",
    m1d: "Meet Сәлем the way you'll use it — in a doorway, with a smile, answered by a real human reply.",
    m2t: "Practice by doing",
    m2d: "Build sentences tile by tile, catch sounds by ear, answer inside conversations. Mistakes become explanations, not punishments.",
    m3t: "Remember on schedule",
    m3d: "TIL resurfaces each word just before you'd forget it — a quiet, honest spaced-repetition notebook.",
    cultureTitle: "Beyond the words",
    cultureSub:
      "Language is how a country thinks out loud. Modern Kazakhstan — its cities, tables and courtesies — is woven into every chapter.",
    previewTitle: "Your first lesson starts now",
    previewSub:
      "No account. Four small steps and you'll already greet someone in Kazakh.",
    startPreview: "Start the mini-lesson",
    previewDone: "You just spoke Kazakh.",
    previewDoneSub:
      "That's lesson one of Chapter 1. The full course continues from exactly here.",
    continueCourse: "Continue to the full course",
    footerTag: "Learn the language. Live the culture.",
    product: "Product",
    learning: "Learning",
    about: "About",
    // app shell
    learn: "Learn",
    practice: "Practice",
    words: "Words",
    grammar: "Grammar",
    sounds: "Sounds",
    stories: "Stories",
    progress: "Progress",
    settings: "Settings",
    readyQ: "Ready for a little Kazakh?",
    continueLearning: "Continue learning",
    continueBtn: "Continue",
    startBtn: "Start",
    chapter: "Chapter",
    lesson: "Lesson",
    checkpoint: "Checkpoint",
    min: "min",
    wordsReady: "words are ready to revisit",
    reviewNow: "Review now",
    todaysGoal: "Today's goal",
    upcoming: "Coming soon",
    startFirst: "Start your first lesson",
    newHere: "Welcome to TIL",
    newHereSub:
      "Your first chapter is open. One small lesson — about three minutes — and Kazakh stops being a stranger.",
    // lesson player
    check: "Check",
    continueX: "Continue",
    gotIt: "Got it",
    correctTitle: "Correct!",
    almostTitle: "Almost — here's the pattern",
    newWord: "New word",
    listenChoose: "Listen and choose",
    tapTiles: "Tap the tiles to build the sentence",
    typeKz: "Type this in Kazakh",
    fillBlank: "Complete the sentence",
    matchPairs: "Match the pairs",
    whatMeans: "What does this mean?",
    howSay: "How do you say this?",
    chooseReply: "Choose the best reply",
    listenRepeat: "Listen, then say it out loud",
    iSaidIt: "I said it out loud",
    playAgain: "Play again",
    lessonDone: "Lesson complete",
    perfectLesson: "Perfect lesson!",
    noMistakes: "You made no mistakes in this lesson.",
    goodWork: "Good work.",
    wordsLearned: "Words from this lesson",
    toRevisit: "Worth revisiting",
    nextLesson: "Next lesson",
    backToLearn: "Back to your path",
    accuracy: "Accuracy",
    time: "Time",
    totalXp: "Total XP",
    exitLesson: "Leave the lesson?",
    exitLessonSub:
      "Your answers so far are saved to your notebook. You can restart anytime.",
    leave: "Leave",
    stay: "Keep learning",
    inARow: "in a row",
    audioNote:
      "Audio requires a Kazakh voice on your device. If unavailable, skip the listening task.",
    // vocab / review
    vocabTitle: "Your word notebook",
    vocabSub: "Every word you've met, kept in one honest place.",
    searchWords: "Search in Kazakh or translation…",
    allWords: "All",
    savedOnly: "Saved",
    dueOnly: "Due for review",
    noWordsYet: "No words here yet",
    noWordsSub:
      "Finish a lesson and its words will move into this notebook automatically.",
    reviewTitle: "Review session",
    reviewSub: "Words resurface just before you'd forget them.",
    nothingDue: "Nothing is due right now",
    nothingDueSub:
      "Your notebook is resting. Learn something new, or peek at your words.",
    startReview: "Start review",
    practiceTitle: "Practice",
    practiceSub: "Short, focused reps between lessons.",
    // grammar / sounds / stories
    grammarTitle: "Grammar, made visible",
    grammarSub:
      "Patterns first, terminology second. Change a word and watch its ending follow the music.",
    harmonyTitle: "The vowel-harmony bench",
    harmonySub: "Pick a word. Guess its plural ending. Then reveal and listen.",
    soundsTitle: "Pronunciation lab",
    soundsSub:
      "Nine letters make Kazakh sound like Kazakh. Meet them one by one.",
    storiesTitle: "Stories & dialogues",
    storiesSub:
      "Short scenes from real life. Listen line by line, answer inside the story.",
    // progress / settings
    progressTitle: "Your progress",
    streak: "day streak",
    wordsKnown: "words in notebook",
    lessonsDone: "lessons completed",
    achievements: "Achievements",
    settingsTitle: "Settings",
    interfaceLang: "Interface language",
    dailyGoal: "Daily goal",
    showTr: "Show pronunciation help (Latin letters)",
    darkTheme: "Evening (dark) theme",
    reduceMotion: "Reduce motion",
    yourName: "Your name",
    saveDevice: "Save progress on this device",
    guestNote:
      "You're learning as a guest. Progress lives in this browser — no email, no tracking.",
    resetProgress: "Reset all progress",
    resetConfirm: "This clears learning history on this device.",
    saveCtaTitle: "Keep your words, lessons and progress in one place.",
    saveCtaSub:
      "Add your name to personalise TIL. Your guest progress carries over — nothing is lost.",
    namePh: "Your name",
    saveBtn: "Save my progress",
    laterBtn: "Continue as guest",
    // onboarding
    obWelcome: "Welcome to TIL",
    obSub:
      "Three quick choices shape your first week. Change any of them later.",
    obWhy: "Why Kazakh?",
    obLevel: "Your starting point",
    obGoal: "Pick a pace that works for you",
    obStart: "Start learning",
    obBack: "Back",
    goal_visit: "I'm visiting Kazakhstan",
    goal_move: "I'm moving to Kazakhstan",
    goal_study: "I study or work here",
    goal_family: "I want to connect with family",
    goal_love: "I love learning languages",
    goal_other: "Something else",
    lvl_new: "Completely new",
    lvl_few: "I know a few words",
    lvl_basic: "I can follow basic conversations",
    perDay: "min / day",
    audioUnavailable:
      "Speech isn't available in this browser — transliteration will guide pronunciation.",
  },
  ru: {
    howItWorks: "Как это работает",
    course: "Курс",
    whyKz: "Почему казахский?",
    login: "Войти",
    startFree: "Начать учиться бесплатно",
    heroKicker: "TIL · УЧИТЕ КАЗАХСКИЙ",
    hero1: "Новый язык.",
    hero2: "Целый новый мир.",
    heroSub:
      "Открывайте казахский через живые разговоры, короткие ежедневные уроки и культуру, стоящую за каждым словом.",
    tryLesson: "Попробовать 2-минутный урок",
    heroLine: "От первого «Сәлем» — до настоящих разговоров.",
    livingTitle: "Казахский — живой язык",
    livingSub:
      "Нажмите на фразу. Услышьте её. Используйте сегодня — на базаре, в кампусе, за дастарханом.",
    methodTitle: "Как учит TIL",
    methodSub:
      "Никакой зубрёжки одиноких списков. Каждое слово приходит внутри момента, который вы можете прожить.",
    m1t: "Слова в контексте",
    m1d: "Встретьте «Сәлем» так, как будете использовать: в дверях, с улыбкой, с живым ответом.",
    m2t: "Практика действием",
    m2d: "Собирайте предложения из плиток, ловите звуки на слух, отвечайте внутри диалогов. Ошибки становятся объяснениями.",
    m3t: "Память по расписанию",
    m3d: "TIL возвращает каждое слово как раз перед тем, как вы его забудете, — тихая честная система повторения.",
    cultureTitle: "За пределами слов",
    cultureSub:
      "Язык — это то, как страна думает вслух. Современный Казахстан вплетён в каждую главу.",
    previewTitle: "Ваш первый урок начинается сейчас",
    previewSub:
      "Без регистрации. Четыре маленьких шага — и вы уже здороваетесь по-казахски.",
    startPreview: "Начать мини-урок",
    previewDone: "Вы только что говорили по-казахски.",
    previewDoneSub:
      "Это первый урок первой главы. Полный курс продолжается ровно отсюда.",
    continueCourse: "Перейти к полному курсу",
    footerTag: "Учите язык. Живите культурой.",
    product: "Продукт",
    learning: "Обучение",
    about: "О проекте",
    learn: "Учиться",
    practice: "Практика",
    words: "Слова",
    grammar: "Грамматика",
    sounds: "Звуки",
    stories: "Истории",
    progress: "Прогресс",
    settings: "Настройки",
    readyQ: "Готовы к капле казахского?",
    continueLearning: "Продолжить обучение",
    continueBtn: "Продолжить",
    startBtn: "Начать",
    chapter: "Глава",
    lesson: "Урок",
    checkpoint: "Контроль",
    min: "мин",
    wordsReady: "слов готово к повторению",
    reviewNow: "Повторить сейчас",
    todaysGoal: "Цель дня",
    upcoming: "Скоро",
    startFirst: "Начать первый урок",
    newHere: "Добро пожаловать в TIL",
    newHereSub:
      "Первая глава открыта. Один маленький урок — около трёх минут — и казахский перестанет быть незнакомцем.",
    check: "Проверить",
    continueX: "Далее",
    gotIt: "Понятно",
    correctTitle: "Верно!",
    almostTitle: "Почти — вот в чём закономерность",
    newWord: "Новое слово",
    listenChoose: "Послушайте и выберите",
    tapTiles: "Нажимайте на плитки, чтобы собрать предложение",
    typeKz: "Напишите это по-казахски",
    fillBlank: "Дополните предложение",
    matchPairs: "Сопоставьте пары",
    whatMeans: "Что это значит?",
    howSay: "Как это сказать?",
    chooseReply: "Выберите лучший ответ",
    listenRepeat: "Послушайте и повторите вслух",
    iSaidIt: "Я произнёс(ла) вслух",
    playAgain: "Ещё раз",
    lessonDone: "Урок пройден",
    perfectLesson: "Идеальный урок!",
    noMistakes: "Ни одной ошибки в этом уроке.",
    goodWork: "Хорошая работа.",
    wordsLearned: "Слова из этого урока",
    toRevisit: "Стоит повторить",
    nextLesson: "Следующий урок",
    backToLearn: "Вернуться к пути",
    accuracy: "Точность",
    time: "Время",
    totalXp: "Всего XP",
    exitLesson: "Покинуть урок?",
    exitLessonSub:
      "Ответы уже сохранены в ваш блокнот. Урок можно начать заново в любой момент.",
    leave: "Покинуть",
    stay: "Остаться",
    inARow: "подряд",
    audioNote:
      "Для аудио необходим казахский голос устройства. Если он недоступен, пропустите задание на слух.",
    vocabTitle: "Ваш словарный блокнот",
    vocabSub: "Каждое встреченное слово — в одном честном месте.",
    searchWords: "Поиск по-казахски или по переводу…",
    allWords: "Все",
    savedOnly: "Сохранённые",
    dueOnly: "К повторению",
    noWordsYet: "Здесь пока пусто",
    noWordsSub: "Завершите урок — и его слова сами переедут в этот блокнот.",
    reviewTitle: "Сеанс повторения",
    reviewSub: "Слова возвращаются как раз перед тем, как забыться.",
    nothingDue: "Сейчас повторять нечего",
    nothingDueSub:
      "Блокнот отдыхает. Выучите что-то новое или загляните в слова.",
    startReview: "Начать повторение",
    practiceTitle: "Практика",
    practiceSub: "Короткие сфокусированные подходы между уроками.",
    grammarTitle: "Грамматика, которую видно",
    grammarSub:
      "Сначала закономерности, потом термины. Меняйте слово — и смотрите, как следует окончание.",
    harmonyTitle: "Скамья сингармонизма",
    harmonySub:
      "Выберите слово. Угадайте окончание множественного числа. Затем откройте и послушайте.",
    soundsTitle: "Лаборатория произношения",
    soundsSub:
      "Девять букв делают казахский казахским. Познакомьтесь с каждой.",
    storiesTitle: "Истории и диалоги",
    storiesSub:
      "Короткие сцены из настоящей жизни. Слушайте по репликам, отвечайте внутри истории.",
    progressTitle: "Ваш прогресс",
    streak: "дней подряд",
    wordsKnown: "слов в блокноте",
    lessonsDone: "уроков завершено",
    achievements: "Достижения",
    settingsTitle: "Настройки",
    interfaceLang: "Язык интерфейса",
    dailyGoal: "Ежедневная цель",
    showTr: "Показывать подсказку произношения (латиница)",
    darkTheme: "Вечерняя (тёмная) тема",
    reduceMotion: "Меньше анимаций",
    yourName: "Ваше имя",
    saveDevice: "Сохранять прогресс на этом устройстве",
    guestNote:
      "Вы учитесь как гость. Прогресс живёт в этом браузере — без почты и слежки.",
    resetProgress: "Сбросить весь прогресс",
    resetConfirm: "Это очистит историю обучения на этом устройстве.",
    saveCtaTitle: "Храните слова, уроки и прогресс в одном месте.",
    saveCtaSub:
      "Добавьте имя, чтобы персонализировать TIL. Гостевой прогресс сохранится — ничего не потеряется.",
    namePh: "Ваше имя",
    saveBtn: "Сохранить мой прогресс",
    laterBtn: "Продолжить как гость",
    obWelcome: "Добро пожаловать в TIL",
    obSub:
      "Три быстрых выбора сформируют вашу первую неделю. Их можно изменить позже.",
    obWhy: "Зачем казахский?",
    obLevel: "Ваша стартовая точка",
    obGoal: "Выберите удобный темп",
    obStart: "Начать учиться",
    obBack: "Назад",
    goal_visit: "Я еду в Казахстан",
    goal_move: "Я переезжаю в Казахстан",
    goal_study: "Я учусь или работаю здесь",
    goal_family: "Хочу общаться с семьёй",
    goal_love: "Люблю учить языки",
    goal_other: "Что-то другое",
    lvl_new: "Полностью с нуля",
    lvl_few: "Знаю несколько слов",
    lvl_basic: "Понимаю простые разговоры",
    perDay: "мин / день",
    audioUnavailable:
      "Синтез речи недоступен в этом браузере — произношение подскажет транслитерация.",
  },
} as const;

export type MsgKey = keyof (typeof dict)["en"];
export function t(locale: Locale, key: MsgKey): string {
  return locale === "kk" ? kk[key] : (dict[locale][key] ?? dict.en[key]);
}

// Kazakh UI draft: requires editorial review. Legacy content remains EN/RU.
export const kk: Record<MsgKey, string> = {
  ...dict.ru,
  learn: "Оқу",
  practice: "Жаттығу",
  words: "Сөздік",
  grammar: "Грамматика",
  sounds: "Дыбыстар",
  stories: "Әңгімелер",
  progress: "Оқу нәтижелері",
  settings: "Баптаулар",
  login: "Кіру",
  startFree: "Оқуды бастау",
  hero1: "Тілді үйрен.",
  hero2: "Қазақстанды таны.",
  continueLearning: "Оқуды жалғастыру",
  continueBtn: "Жалғастыру",
  startBtn: "Бастау",
  chapter: "Бөлім",
  lesson: "Сабақ",
  checkpoint: "Қайталау",
  min: "мин",
  check: "Тексеру",
  continueX: "Жалғастыру",
  gotIt: "Түсіндім",
  correctTitle: "Дұрыс",
  almostTitle: "Түсіндірме",
  newWord: "Жаңа сөз",
  listenChoose: "Тыңдап, таңдаңыз",
  tapTiles: "Сөздерден сөйлем құраңыз",
  typeKz: "Қазақша жазыңыз",
  fillBlank: "Сөйлемді толықтырыңыз",
  matchPairs: "Жұптарды табыңыз",
  whatMeans: "Мағынасы қандай?",
  howSay: "Қалай айтылады?",
  chooseReply: "Жауапты таңдаңыз",
  listenRepeat: "Тыңдап, дауыстап қайталаңыз",
  iSaidIt: "Қайталадым",
  lessonDone: "Сабақ аяқталды",
  wordsLearned: "Сабақтағы сөздер",
  toRevisit: "Қайталау қажет",
  nextLesson: "Келесі сабақ",
  backToLearn: "Оқу жоспарына оралу",
  exitLesson: "Сабақтан шығу керек пе?",
  leave: "Шығу",
  stay: "Жалғастыру",
  vocabTitle: "Жеке сөздік",
  searchWords: "Сөз іздеу…",
  allWords: "Барлығы",
  savedOnly: "Сақталған",
  dueOnly: "Қайталау",
  noWordsYet: "Әзірге сөздер жоқ",
  reviewTitle: "Қайталау",
  startReview: "Қайталауды бастау",
  practiceTitle: "Жеке жаттығу",
  settingsTitle: "Баптаулар",
  interfaceLang: "Интерфейс тілі",
  showTr: "Транслитерацияны көрсету",
  darkTheme: "Қараңғы тақырып",
  reduceMotion: "Қозғалысты азайту",
  yourName: "Атыңыз",
  resetProgress: "Оқу тарихын өшіру",
  laterBtn: "Қонақ ретінде жалғастыру",
  audioUnavailable:
    "Қазақша дауыс қолжетімсіз. Бұл құрылғыда аудиотапсырманы өткізуге болады.",
};

```
