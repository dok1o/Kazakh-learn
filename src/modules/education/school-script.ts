import { z } from "zod";
export const exerciseSchema = z.object({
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
  ]),
  prompt: z.string(),
  choices: z.array(z.string()).min(2),
  answer: z.string(),
  explanation: z.string(),
});
export type SchoolExercise = z.infer<typeof exerciseSchema>;
// Closed, explicitly enumerated paradigm: never attach guessed suffixes to arbitrary text.
export const schoolLexicon = [
  {
    word: "ауыл",
    loc: "ауылда",
    dat: "ауылға",
    abl: "ауылдан",
    harmony: "жуан",
    meaning: "село",
  },
  {
    word: "мектеп",
    loc: "мектепте",
    dat: "мектепке",
    abl: "мектептен",
    harmony: "жіңішке",
    meaning: "школа",
  },
  {
    word: "қала",
    loc: "қалада",
    dat: "қалаға",
    abl: "қаладан",
    harmony: "жуан",
    meaning: "город",
  },
  {
    word: "кітапхана",
    loc: "кітапханада",
    dat: "кітапханаға",
    abl: "кітапханадан",
    harmony: "жуан",
    meaning: "библиотека",
  },
  {
    word: "көл",
    loc: "көлде",
    dat: "көлге",
    abl: "көлден",
    harmony: "жіңішке",
    meaning: "озеро",
  },
  {
    word: "саябақ",
    loc: "саябақта",
    dat: "саябаққа",
    abl: "саябақтан",
    harmony: "жуан",
    meaning: "парк",
  },
  {
    word: "үй",
    loc: "үйде",
    dat: "үйге",
    abl: "үйден",
    harmony: "жіңішке",
    meaning: "дом",
  },
  {
    word: "өзен",
    loc: "өзенде",
    dat: "өзенге",
    abl: "өзеннен",
    harmony: "жіңішке",
    meaning: "река",
  },
] as const;
export function schoolScript(seed: number): SchoolExercise[] {
  const n = Math.abs(Math.trunc(seed)) % 96,
    w = schoolLexicon[n % 8],
    other = schoolLexicon[(n + 3) % 8];
  const caseKey = (["loc", "dat", "abl"] as const)[Math.floor(n / 8) % 3];
  const question = {
    loc: "Қайда?",
    dat: "Қайда? Қай бағытқа?",
    abl: "Қайдан?",
  }[caseKey];
  const forms = [w.loc, w.dat, w.abl];
  const pairs = [
    ["қара", "қарап", "қараып"],
    ["көр", "көріп", "көрп"],
    ["бар", "барып", "барп"],
    ["кел", "келіп", "келп"],
  ] as const;
  const verb = pairs[Math.floor(n / 24) % 4];
  const raw = [
    {
      type: "gap",
      prompt: `Тиісті сөзді қой: «Біз ${w.word} туралы сөйлестік. Кездесу ${w.loc} өтті». Екінші сөйлемдегі мекен сөзін таңда.`,
      choices: forms,
      answer: w.loc,
      explanation: "Оқиғаның болған орнын жатыс септік білдіреді.",
    },
    {
      type: "harmony",
      prompt: `«${w.word}» сөзінің соңғы буыны қандай?`,
      choices: ["жуан", "жіңішке"],
      answer: w.harmony,
      explanation:
        "Қосымшаны таңдағанда соңғы буынның жуан-жіңішкелігін ескереміз. Бұл жаттығу тек берілген сөзге қатысты.",
    },
    {
      type: "case",
      prompt: `«${w.word}» сөзін берілген сұраққа сай өзгерт: ${question}`,
      choices: forms,
      answer: w[caseKey],
      explanation: `Осы парадигмада дұрыс форма — ${w[caseKey]}. Жатыс: ${w.loc}; барыс: ${w.dat}; шығыс: ${w.abl}.`,
    },
    {
      type: "affix",
      prompt: `Көсемшені таңда: ${verb[0]} + ...`,
      choices: [verb[1], verb[2]],
      answer: verb[1],
      explanation: `Бұл етістіктің тексерілген көсемше тұлғасы — ${verb[1]}.`,
    },
    {
      type: "order",
      prompt: `Берілген ойды бейтарап хабарлы сөйлеммен жеткіз: «Кім? — Біз. Не істедік? — бағытты таңдадық. Қалай? — картаны қарап».`,
      choices: [
        "Біз картаны қарап, бағытты таңдадық.",
        "Біз картаны қарап, бағытты таңдады.",
      ],
      answer: "Біз картаны қарап, бағытты таңдадық.",
      explanation:
        "«Біз» бастауышымен «таңдадық» қиысады. Басқа табиғи сөз тәртібі қате деп бағаланбайды; мұнда тек берілген екі нұсқа салыстырылады.",
    },
    {
      type: "matching",
      prompt: `Сәйкестікті таңда: ${w.word} — ?`,
      choices: [w.meaning, other.meaning],
      answer: w.meaning,
      explanation: `${w.word} — ${w.meaning}.`,
    },
    {
      type: "vocabulary",
      prompt: `«${other.meaning}» сөзінің қазақша баламасы қайсы?`,
      choices: [w.word, other.word],
      answer: other.word,
      explanation: `Бұл контексте дұрыс балама — ${other.word}.`,
    },
    {
      type: "error",
      prompt: `Мекенді білдіретін дұрыс жұпты таңда (${w.word}).`,
      choices: [`Кездесу ${w.loc} өтті.`, `Кездесу ${w.abl} өтті.`],
      answer: `Кездесу ${w.loc} өтті.`,
      explanation:
        "Өткен іс-шараның орны бұл сөйлемде жатыс септігімен беріледі. Шығыс септік шығу орнын білдірер еді.",
    },
  ];
  return raw.map((r, i) =>
    exerciseSchema.parse({ ...r, id: `script-v1-${n}-${i}` }),
  );
}
