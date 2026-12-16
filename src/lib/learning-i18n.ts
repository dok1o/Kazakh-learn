import type { Locale } from "./i18n";
// Editorial translations; completeness tests are not linguistic approval.
export const learningStrings = {
  ocrSize: [
    "Maximum 20 MB; select only permitted contents pages.",
    "Максимум 20 МБ. Загрузите только разрешённые страницы оглавления.",
    "Ең көбі 20 МБ. Тек рұқсат етілген мазмұн беттерін таңдаңыз.",
  ],
  ocrType: [
    "PDF, JPEG, PNG and WebP are supported.",
    "Поддерживаются PDF, JPEG, PNG и WebP.",
    "PDF, JPEG, PNG және WebP қолдау табады.",
  ],
  ocrRange: [
    "Select 1 to 3 pages.",
    "Выберите от 1 до 3 страниц.",
    "1–3 бет таңдаңыз.",
  ],
  ocrOutside: [
    "The first page is outside this PDF.",
    "Начальная страница за пределами PDF.",
    "Алғашқы бет PDF шегінен тыс.",
  ],
  ocrImageSize: [
    "Image is too large; crop to the contents.",
    "Слишком большое изображение: обрежьте оглавление.",
    "Сурет тым үлкен: тек мазмұнды қалдырып қиыңыз.",
  ],
  ocrEmpty: [
    "No text recognized. Try a clearer photo or manual entry.",
    "Текст не распознан. Попробуйте более чёткое фото или ручной ввод.",
    "Мәтін танылмады. Анығырақ фото қолданыңыз не қолмен енгізіңіз.",
  ],
  ocrProgress: [
    "Recognition progress",
    "Ход распознавания",
    "Мәтінді тану барысы",
  ],
  ocrPage: ["Extracting page", "Извлечение страницы", "Бет мәтінін алу"],
  audioTitle: [
    "Kazakh audio / personal native-speaker recording",
    "Казахская озвучка / личная запись носителя",
    "Қазақша дыбыстау / жеке аудиожазба",
  ],
  voiceAvailable: [
    "A Kazakh voice is reported by this device. Pronunciation has not been reviewed; playback does not certify listening mastery.",
    "Браузер сообщает о казахском голосе. Качество произношения TIL не проверено; прослушивание не считается автоматически подтверждённым навыком.",
    "Құрылғыда қазақша дауыс бар. Айтылым сапасы тексерілмеген; тыңдау дағдысы автоматты расталмайды.",
  ],
  voiceMissing: [
    "No Kazakh voice found. No other-language voice is substituted. Reviewed recordings are not yet available.",
    "Казахский голос на устройстве не найден. Голос другого языка не подставляется. Подготовленных проверенных аудиозаписей пока нет.",
    "Құрылғыда қазақша дауыс табылмады. Басқа тілдің дауысы қолданылмайды. Тексерілген дайын аудиожазбалар әзірге жоқ.",
  ],
  voiceError: [
    "Kazakh voice is currently unavailable.",
    "Казахский голос сейчас недоступен.",
    "Қазақша дауыс қазір қолжетімсіз.",
  ],
  speakText: ["Read text", "Озвучить текст", "Мәтінді дыбыстау"],
  speakWords: ["Read vocabulary", "Озвучить лексику", "Сөздерді дыбыстау"],
  speakDialogue: ["Read dialogue", "Озвучить диалог", "Диалогті дыбыстау"],
  stop: ["Stop audio", "Остановить озвучку", "Дыбыстауды тоқтату"],
  recording: [
    "Permitted native-speaker recording (on this device only)",
    "Разрешённая запись носителя (только на этом устройстве)",
    "Рұқсат етілген аудиожазба (тек осы құрылғыда)",
  ],
  audioLimit: [
    "Choose an audio file up to 20 MB.",
    "Нужен аудиофайл до 20 МБ.",
    "Көлемі 20 МБ-тан аспайтын аудиофайл қажет.",
  ],
  audioPrivacy: [
    "Use only with permission of the author and speaker. No server upload. Confirm its relevance and pronunciation with a teacher. Device voices may use the operating system's own service; TIL cannot cache their audio output.",
    "Нужно разрешение автора и говорящего. Файл не отправляется на сервер. Соответствие уроку и произношение проверяет преподаватель. Системный голос может использовать сервис ОС; TIL не может кешировать его аудиовыход.",
    "Автор мен сөйлеушінің рұқсаты қажет. Файл серверге жіберілмейді. Сабаққа сәйкестігі мен айтылымын мұғалім тексереді. Жүйелік дауыс ОЖ қызметін қолдануы мүмкін; оның аудио шығысын TIL кэштей алмайды.",
  ],
  speed: ["Playback speed", "Скорость воспроизведения", "Ойнату жылдамдығы"],
  cacheConsent: [
    "I have permission to keep this recording on this device for this text",
    "У меня есть разрешение сохранить эту запись на устройстве для данного текста",
    "Осы мәтіннің аудиосын құрылғыда сақтауға рұқсатым бар",
  ],
  cacheSave: [
    "Save recording locally",
    "Сохранить запись локально",
    "Жазбаны құрылғыда сақтау",
  ],
  cacheRemove: [
    "Delete saved recording",
    "Удалить сохранённую запись",
    "Сақталған жазбаны жою",
  ],
  cacheSaved: [
    "Recording saved on this device. Not uploaded or methodically approved.",
    "Запись сохранена на устройстве. Не опубликована и не одобрена методически.",
    "Жазба құрылғыда сақталды. Жарияланбаған, әдістемелік тұрғыда мақұлданбаған.",
  ],
  cacheError: [
    "Local audio storage is unavailable or full.",
    "Локальное аудиохранилище недоступно или заполнено.",
    "Жергілікті аудиоқойма қолжетімсіз немесе толы.",
  ],
  ocrTitle: [
    "TOC photo or PDF — local recognition",
    "Фото или PDF оглавления — локальное распознавание",
    "Мазмұнның фотосы не PDF — құрылғыда тану",
  ],
  ocrPrivacy: [
    "Crop to the contents and remove personal data. Processing stays in your browser. Correct and confirm the result separately. Select up to 3 PDF pages per run.",
    "Обрежьте фото до оглавления и удалите персональные данные. Файл обрабатывается в браузере, не отправляется OCR/AI-сервису и не сохраняется. Результат нужно исправить и отдельно подтвердить. Для PDF не более 3 страниц за запуск.",
    "Фотода тек мазмұнды қалдырып, жеке деректерді жойыңыз. Файл браузерде өңделеді, OCR/AI қызметіне жіберілмейді және сақталмайды. Нәтижені түзетіп, бөлек растаңыз. Бір ретте PDF-тің 3 бетіне дейін таңдаңыз.",
  ],
  ocrFile: [
    "Permitted photo / PDF",
    "Разрешённое фото / PDF",
    "Рұқсат етілген фото / PDF",
  ],
  ocrFirst: ["First PDF page", "Первая страница PDF", "PDF-тің алғашқы беті"],
  ocrPages: ["Number of pages", "Количество страниц", "Бет саны"],
  ocrRights: [
    "I have the right to process these pages and have removed unnecessary personal data.",
    "У меня есть право обработать эти страницы; я удалил(а) ненужные персональные данные.",
    "Бұл беттерді өңдеуге құқығым бар; қажетсіз жеке деректерді жойдым.",
  ],
  ocrLoading: [
    "Loading local OCR…",
    "Загрузка локального OCR…",
    "Жергілікті OCR жүктелуде…",
  ],
  ocrReady: [
    "Text received. Correct it below and confirm the order.",
    "Текст получен. Исправьте его в поле ниже и подтвердите последовательность.",
    "Мәтін алынды. Төменде түзетіп, тақырыптар ретін растаңыз.",
  ],
  ocrError: [
    "Could not recognize text.",
    "Не удалось распознать текст.",
    "Мәтінді тану мүмкін болмады.",
  ],
  ocrBusy: ["Recognizing…", "Распознавание…", "Мәтін танылуда…"],
  ocrCancel: ["Cancel recognition", "Отменить распознавание", "Тануды тоқтату"],
  ocrCancelled: [
    "Recognition cancelled; existing text was not replaced.",
    "Распознавание отменено; прежний текст не заменён.",
    "Тану тоқтатылды; бұрынғы мәтін өзгертілмеді.",
  ],
  ocrRun: ["Recognize on device", "Распознать на устройстве", "Құрылғыда тану"],
} as const;
export function learningText(
  locale: Locale,
  key: keyof typeof learningStrings,
): string {
  return learningStrings[key][locale === "en" ? 0 : locale === "ru" ? 1 : 2];
}
