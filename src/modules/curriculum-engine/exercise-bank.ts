import { z } from "zod";
import { foundationRows } from "./foundation-units.ts";
import { extendedNounForms } from "./noun-paradigms.ts";
import { schoolScript } from "../education/school-script.ts";
import { schoolLessons } from "../education/school-lessons.ts";
export const factoryTaskSchema = z.object({
  id: z.string(),
  type: z.enum([
    "gap",
    "harmony",
    "case",
    "affix",
    "order",
    "matching",
    "vocabulary",
    "error",
    "plural",
    "possessive",
    "declension",
    "tense",
    "past",
    "negative",
    "question",
    "comparison",
    "numeral",
    "derivation",
    "pronoun",
    "comprehension",
    "dialogue",
  ]),
  knowledgeId: z.string(),
  prompt: z.string().min(5),
  choices: z.array(z.string()).min(2),
  answer: z.string().min(1),
  explanation: z.string().min(10),
  difficulty: z.number().int().min(1).max(5),
  review: z.literal("pending"),
});
export type FactoryTask = z.infer<typeof factoryTaskSchema>;
// Explicit paradigms, not a general morphological analyser. No productive rule applied to user input.
export const nounForms = [
  [
    "ауыл",
    "ауылдар",
    "ауылым",
    "ауылдың",
    "ауылды",
    "ауылға",
    "ауылда",
    "ауылдан",
    "ауылмен",
  ],
  [
    "мектеп",
    "мектептер",
    "мектебім",
    "мектептің",
    "мектепті",
    "мектепке",
    "мектепте",
    "мектептен",
    "мектеппен",
  ],
  [
    "қала",
    "қалалар",
    "қалам",
    "қаланың",
    "қаланы",
    "қалаға",
    "қалада",
    "қаладан",
    "қаламен",
  ],
  [
    "кітап",
    "кітаптар",
    "кітабым",
    "кітаптың",
    "кітапты",
    "кітапқа",
    "кітапта",
    "кітаптан",
    "кітаппен",
  ],
  [
    "көл",
    "көлдер",
    "көлім",
    "көлдің",
    "көлді",
    "көлге",
    "көлде",
    "көлден",
    "көлмен",
  ],
  [
    "өзен",
    "өзендер",
    "өзенім",
    "өзеннің",
    "өзенді",
    "өзенге",
    "өзенде",
    "өзеннен",
    "өзенмен",
  ],
  ["үй", "үйлер", "үйім", "үйдің", "үйді", "үйге", "үйде", "үйден", "үймен"],
  [
    "дәптер",
    "дәптерлер",
    "дәптерім",
    "дәптердің",
    "дәптерді",
    "дәптерге",
    "дәптерде",
    "дәптерден",
    "дәптермен",
  ],
  [
    "қалам",
    "қаламдар",
    "қаламым",
    "қаламның",
    "қаламды",
    "қаламға",
    "қаламда",
    "қаламнан",
    "қаламмен",
  ],
  [
    "дос",
    "достар",
    "досым",
    "достың",
    "досты",
    "досқа",
    "доста",
    "достан",
    "доспен",
  ],
  [
    "сурет",
    "суреттер",
    "суретім",
    "суреттің",
    "суретті",
    "суретке",
    "суретте",
    "суреттен",
    "суретпен",
  ],
  [
    "бала",
    "балалар",
    "балам",
    "баланың",
    "баланы",
    "балаға",
    "балада",
    "баладан",
    "баламен",
  ],
  ["ән", "әндер", "әнім", "әннің", "әнді", "әнге", "әнде", "әннен", "әнмен"],
  [
    "күй",
    "күйлер",
    "күйім",
    "күйдің",
    "күйді",
    "күйге",
    "күйде",
    "күйден",
    "күймен",
  ],
  [
    "құрал",
    "құралдар",
    "құралым",
    "құралдың",
    "құралды",
    "құралға",
    "құралда",
    "құралдан",
    "құралмен",
  ],
  [
    "жол",
    "жолдар",
    "жолым",
    "жолдың",
    "жолды",
    "жолға",
    "жолда",
    "жолдан",
    "жолмен",
  ],
  ...extendedNounForms.filter((r) => r[0] !== "дос"),
] as const;
export const verbForms = [
  ["бар", "барамын", "бардым", "бармаймын", "барасың ба?"],
  ["кел", "келемін", "келдім", "келмеймін", "келесің бе?"],
  ["оқы", "оқимын", "оқыдым", "оқымаймын", "оқисың ба?"],
  ["жаз", "жазамын", "жаздым", "жазбаймын", "жазасың ба?"],
  ["көр", "көремін", "көрдім", "көрмеймін", "көресің бе?"],
  ["тыңда", "тыңдаймын", "тыңдадым", "тыңдамаймын", "тыңдайсың ба?"],
  ["сөйле", "сөйлеймін", "сөйледім", "сөйлемеймін", "сөйлейсің бе?"],
  ["үйрен", "үйренемін", "үйрендім", "үйренбеймін", "үйренесің бе?"],
] as const;
const tasks: FactoryTask[] = [];
function add(
  type: string,
  knowledgeId: string,
  prompt: string,
  choices: readonly string[],
  answer: string,
  explanation: string,
  difficulty = 2,
) {
  tasks.push(
    factoryTaskSchema.parse({
      id: `bank-v2-${tasks.length}`,
      type,
      knowledgeId,
      prompt,
      choices: [...choices],
      answer,
      explanation,
      difficulty,
      review: "pending",
    }),
  );
}
const oldSkills: Record<string, string> = {
  gap: "locative",
  harmony: "vowel-harmony",
  case: "cases",
  affix: "converb",
  order: "sentence",
  matching: "spelling",
  vocabulary: "spelling",
  error: "locative",
};
for (let n = 0; n < 96; n++)
  for (const q of schoolScript(n))
    add(
      q.type,
      oldSkills[q.type],
      q.prompt,
      q.choices,
      q.answer,
      q.explanation +
        " Бұл тапсырмада тек берілген жабық нұсқалар салыстырылады.",
    );
function addNounTasks(r: readonly string[]) {
  add(
    "plural",
    "affix-choice",
    `Көптік тұлғаны таңда: «${r[0]}».`,
    [r[1], r[2], r[3]],
    r[1],
    `Бұл сөздің көптік тұлғасы — ${r[1]}. Басқа нұсқалар көптік емес.`,
  );
  add(
    "possessive",
    "affix-choice",
    `Бірінші жақ жекеше тәуелде: «менің ${r[0]}...».`,
    [r[2], r[1], r[4]],
    r[2],
    `Менің деген иелікке сәйкес тұлға — ${r[2]}. Кей түбірлерде дыбыс өзгерісі бар: кітап → кітабым.`,
  );
  for (const [index, label] of [
    [3, "ілік"],
    [4, "табыс"],
    [5, "барыс"],
    [6, "жатыс"],
    [7, "шығыс"],
    [8, "көмектес"],
  ] as const)
    add(
      "declension",
      "cases",
      `«${r[0]}» сөзінің ${label} септігіндегі тұлғасын тап.`,
      [r[index], r[index === 3 ? 4 : 3], r[1]],
      r[index],
      `${label} септіктегі осы сөздің берілген парадигмадағы тұлғасы — ${r[index]}. Мәнмәтінсіз сөйлем мағынасын бағалап отырған жоқпыз.`,
    );
}
for (const r of nounForms.slice(0, 16)) addNounTasks(r);
for (const v of verbForms) {
  const rows = [
    [1, "tense", "ауыспалы осы шақ, бірінші жақ жекеше"],
    [2, "past", "жедел өткен шақ, бірінші жақ жекеше"],
    [3, "negative", "ауыспалы осы шақтың болымсыз түрі, бірінші жақ жекеше"],
    [4, "question", "екінші жақ жекеше сұраулы түрі"],
  ] as const;
  for (const [i, type, label] of rows)
    add(
      type,
      "sentence",
      `«${v[0]}» етістігі: ${label}.`,
      [v[i], v[i === 1 ? 2 : 1], v[i === 3 ? 4 : 3]],
      v[i],
      `Берілген жақ пен мағынаға сәйкес тұлға — «${v[i]}». Өзге шақта бұл етістіктің басқа формалары да болуы мүмкін.`,
      3,
    );
}
for (const [a, b, c] of [
  ["жақсы", "жақсырақ", "өте жақсы"],
  ["үлкен", "үлкенірек", "өте үлкен"],
  ["кіші", "кішірек", "өте кіші"],
  ["биік", "биігірек", "өте биік"],
  ["жылы", "жылырақ", "өте жылы"],
])
  add(
    "comparison",
    "affix-choice",
    `Салыстырмалы шырай тұлғасын таңда: ${a}.`,
    [a, b, c],
    b,
    `Салыстыру мағынасын беретін тұлға — ${b}. «${c}» күшейту мағынасын береді.`,
  );
for (const [n, cardinal, ordinal] of [
  ["1", "бір", "бірінші"],
  ["2", "екі", "екінші"],
  ["3", "үш", "үшінші"],
  ["4", "төрт", "төртінші"],
  ["5", "бес", "бесінші"],
  ["6", "алты", "алтыншы"],
  ["7", "жеті", "жетінші"],
  ["8", "сегіз", "сегізінші"],
  ["9", "тоғыз", "тоғызыншы"],
  ["10", "он", "оныншы"],
])
  add(
    "numeral",
    "affix-choice",
    `${n}: реттік сан есімді таңда.`,
    [cardinal, ordinal],
    ordinal,
    `${cardinal} — есептік сан есім; ${ordinal} — рет тәртібін білдіреді.`,
  );
for (const [root, derived, inflected] of [
  ["жұмыс", "жұмысшы", "жұмысқа"],
  ["ән", "әнші", "әнге"],
  ["өнер", "өнерпаз", "өнерді"],
  ["дос", "достық", "досқа"],
  ["бала", "балалық", "балаға"],
  ["күй", "күйші", "күйге"],
])
  add(
    "derivation",
    "word-formation",
    `«${root}» түбірінен жасалған жаңа сөзді таңда (септелген тұлға емес).`,
    [derived, inflected],
    derived,
    `${derived} — жаңа лексикалық мағынасы бар сөз. ${inflected} — түбірдің септелген тұлғасы.`,
  );
for (const [prompt, answer, wrong, why] of [
  [
    "Болымсыздық есімдігін тап.",
    "Ешкім",
    "Әркім",
    "Ешкім — болымсыздық, әркім — белгісіздік есімдігі.",
  ],
  ["Өздік есімдігін тап.", "Өзім", "Бәрі", "Өзім — өздік есімдігі."],
  [
    "Жалпылау есімдігін тап.",
    "Барлығы",
    "Біреу",
    "Барлығы топты тұтас қамтиды.",
  ],
  [
    "Белгісіздік есімдігін тап.",
    "Біреу",
    "Мен",
    "Біреу нақты аталмаған адамға сілтейді.",
  ],
])
  add("pronoun", "pronouns", prompt, [answer, wrong], answer, why);
function addLessonQuestions(l: (typeof schoolLessons)[number]) {
  for (const q of l.questions)
    add(
      q.type ?? "comprehension",
      q.knowledgeId ?? (l.teaching ? "main-idea" : "fact-opinion"),
      `${l.title}: ${q.prompt}`,
      q.choices,
      q.answer,
      `${q.explanation} Бұл сұраққа жауап беру үшін «${l.title}» мәтінін оқу қажет.`,
      l.grade === 11 ? 3 : 2,
    );
}
// Preserve the original 289 bank-v2 IDs for locally saved answers.
for (const l of schoolLessons.slice(0, 22)) addLessonQuestions(l);
for (const [prompt, answer, wrong] of [
  [
    "Сұхбат алдында рұқсат сұра.",
    "Сізге сұрақ қоюға бола ма?",
    "Сен міндетті түрде жауап бер.",
  ],
  [
    "Пікірмен сыпайы келіспе.",
    "Ойыңыз түсінікті, бірақ басқа ұсынысым бар.",
    "Сен ештеңе білмейсің.",
  ],
  [
    "Бейтаныс адамға алғыс айт.",
    "Көмегіңізге рақмет!",
    "Жауап беруге міндеттісің.",
  ],
  [
    "Сапар туралы нақтылау сұрағын таңда.",
    "Кездесетін орын қайда?",
    "Барлық сапар бірдей.",
  ],
])
  add(
    "dialogue",
    "cultural-dialogue",
    prompt,
    [answer, wrong],
    answer,
    "Жағдаятта сыпайы әрі нақты сөйлесу маңызды. Өзгенің таңдауына қысым жасама.",
  );
for (const l of schoolLessons.slice(22).filter((l) => !l.teaching))
  addLessonQuestions(l);
for (const r of nounForms.slice(16)) addNounTasks(r);
for (const [id, , label, , example, incorrect, feedback] of foundationRows) {
  add(
    "error",
    id,
    `${label}: дұрыс түсіндірілген не дұрыс рәсімделген үлгіні таңда.`,
    [example, incorrect],
    example,
    feedback,
  );
}
// Previously theoretical units now have their own contextual checks.
for (const [id, prompt, correct, incorrect, explanation] of [
  [
    "homonyms",
    "«Жаз келді. Хатыңды жаз». Екі жаз сөзін салыстыр.",
    "Біріншісі — жыл мезгілі, екіншісі — қимылға бұйрық.",
    "Екеуі де тек жыл мезгілін білдіреді.",
    "Келді сөзімен жаз мезгіл атауы болып тұр; хатыңды деген нысан жазу әрекетіне қатысты. Контекст сөз табын айқындайды.",
  ],
  [
    "punctuation",
    "Жай хабарлау мақсатына сай белгіні таңда: «Көрме бүгін ашылды…»",
    "Көрме бүгін ашылды.",
    "Көрме бүгін ашылды?",
    "Жағдаятта сұрақ емес, ақпарат хабарланып тұр; сондықтан осы бейтарап үлгіге нүкте сәйкес.",
  ],
  [
    "style",
    "Мұғалімге ресми өтінішке сай сөйлемді таңда.",
    "Кеңес алуға уақыт бөлуіңізді сұраймын.",
    "Әй, тез кел, түсіндір!",
    "Бірінші нұсқа сыпайы өтінішті анық береді. Екіншісі қысым мен дөрекі үндеуді қолданады, ресми адресатқа сәйкес емес.",
  ],
  [
    "fact-opinion",
    "«Меніңше, бұл ең қызықты көрме» сөйлеміндегі бағалауды анықта.",
    "Бұл — сөйлеушінің пікірі.",
    "Бұл — барлық көрмені өлшеумен дәлелденген факт.",
    "Меніңше сөзі жеке ұстанымды, ең қызықты субъективті бағаны көрсетеді. Салыстырмалы зерттеу туралы мәлімет берілмеген.",
  ],
  [
    "argument-writing",
    "«Аулаға көлеңке қажет» тезисіне қатысты уәжді таңда.",
    "Ағаштар өскенде демалатын орынға көлеңке түсіре алады.",
    "Көршімнің дәптері көк түсті.",
    "Бірінші уәж ауладағы көлеңке қажеттігіне қатысты. Дәптердің түсі бұл тезисті негіздемейді; ағаштың өсу уақыты мен орнын бөлек жоспарлау қажет.",
  ],
  [
    "public-speaking",
    "Тыңдаушы түсінбегенде баяндамашыға лайық әрекет қайсы?",
    "Терминді қарапайым мысалмен түсіндіру.",
    "Тыңдаушыны білмегені үшін кемсіту.",
    "Қарапайым мысал ортақ түсінік қалыптастырады. Тыңдаушыны кемсіту мазмұнды түсінуге көмектеспейді.",
  ],
  [
    "literary-response",
    "Кейіпкер өз қатесін мойындады. Осы әрекетке сүйенген сақ тұжырымды таңда.",
    "Осы көріністе ол жауапкершілік танытты.",
    "Ол өмірінде ешқашан басқа қате жасамаған.",
    "Бір әрекет осы көріністегі мінезді талдауға негіз болады, бірақ кейіпкердің бүкіл өмірі туралы абсолют қорытындыны дәлелдемейді.",
  ],
  [
    "nouns",
    "Дерексіз ұғымды білдіретін зат есімді таңда.",
    "мейірім",
    "орындық",
    "Мейірім — оймен танылатын ұғым; орындық — нақты бұйым. Бұл жабық жұпта деректі және дерексіз мағыналар айқын ажыратылған.",
  ],
  [
    "possessive",
    "Бірінші жақ көпше иелікке сай үлгіні таңда.",
    "біздің жобамыз",
    "менің жобамыз",
    "Біздің сөзіне бірінші жақ көпше тәуелдік -мыз сәйкес. Менің жекеше иелігі жобам тұлғасын талап етеді.",
  ],
  [
    "adverbs",
    "«Бүгін топ кездеседі» сөйлеміндегі мезгіл үстеуін тап.",
    "бүгін",
    "топ",
    "Бүгін қашан? сұрағына жауап беріп, әрекеттің мезгілін атайды. Топ — зат есім, әрекетке қатысушыларды білдіреді.",
  ],
])
  add("error", id, prompt, [correct, incorrect], correct, explanation);
// Append, never insert before persisted legacy task IDs.
for (const l of schoolLessons.filter((l) => l.teaching)) addLessonQuestions(l);
// A different seed/distractor order is NOT a different exercise. Deduplicate by target prompt and answer.
const seen = new Set<string>();
export const exerciseBank = tasks
  .filter((t) => {
    const k = JSON.stringify([t.prompt, t.answer]);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  })
  .map((t, i) => ({ ...t, id: `bank-v2-${i}` }));
export function targetedPractice(
  ids: string[],
  seed = 0,
  count = 6,
): FactoryTask[] {
  const eligible = exerciseBank.filter(
    (t) => ids.includes(t.knowledgeId) && t.type !== "comprehension",
  );
  if (!eligible.length) return [];
  const start =
    ((Math.trunc(seed) % eligible.length) + eligible.length) % eligible.length;
  return Array.from(
    { length: Math.min(count, eligible.length) },
    (_, i) => eligible[(start + i) % eligible.length],
  );
}
