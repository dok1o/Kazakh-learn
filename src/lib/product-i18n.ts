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
