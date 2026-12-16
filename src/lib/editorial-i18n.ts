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
