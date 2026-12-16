import { primaryRows } from "./original-primary.ts";
import { middleRows } from "./original-middle.ts";
import { upperRows } from "./original-upper.ts";
import { knowledgeBase } from "./knowledge-base.ts";
/** Each row is individually authored: story, vocabulary, comprehension, editing
 * contrast/feedback and transfer writing. Assembly adds shared teaching supports,
 * not new stories or inflated exercise variants. Grade placement is editorial. */
export type OriginalRow = [
  grade: number,
  slug: string,
  title: string,
  knowledgeId: string,
  text: string,
  words: string,
  question: string,
  answer: string,
  distractor: string,
  incorrect: string,
  correct: string,
  feedback: string,
  writing: string,
];
export const originalRows: OriginalRow[] = [
  ...primaryRows,
  ...middleRows,
  ...upperRows,
];
export const originalPacks = originalRows.map(
  (
    [
      grade,
      slug,
      title,
      knowledgeId,
      text,
      words,
      prompt,
      answer,
      distractor,
      incorrect,
      correct,
      feedback,
      writing,
    ],
    index,
  ) => {
    const unit = knowledgeBase.find((u) => u.id === knowledgeId);
    if (!unit) throw Error(`Unknown original lesson knowledge ${knowledgeId}`);
    const vocabulary = words.split(";").map((pair) => {
      const at = pair.indexOf("=");
      if (at < 1) throw Error(`Missing vocabulary meaning ${slug}`);
      return [pair.slice(0, at), pair.slice(at + 1)] as [string, string];
    });
    const ordinal = index % 7,
      quarter = ordinal < 2 ? 1 : ordinal < 4 ? 2 : ordinal < 6 ? 3 : 4;
    return {
      id: `til-g${grade}-${slug}`,
      bookId: `til-original-grade-${grade}`,
      grade,
      subject: grade <= 4 ? "Қазақ тілі" : "Қазақ тілі мен әдебиеті",
      title,
      section: `TIL авторлық қосымша курс · ${grade}-сынып · ${quarter}-тоқсанға ұсыныс`,
      // This is NOT a textbook part/number or an official year programme.
      part: 1,
      numbers: [],
      source: "https://github.com/dok1o/Kazakh-learn",
      knowledgeIds: [knowledgeId],
      learningGoals: [
        `«${title}» мәтініндегі негізгі әрекетті дәлелмен түсіндіру`,
        `${unit.label}: берілген дұрыс және қате қолданысты салыстыру`,
        "Өз мәтінін нақты мақсатқа сай жазып, кері байланыспен түзету",
      ],
      text,
      vocabulary,
      dialogue: [
        `Мұғалім: ${prompt}`,
        `Оқушы: ${answer}.`,
        `Мұғалім: Осы жауабыңа мәтіннен тірек көрсет.`,
        `Оқушы: Жауабымды үзіндімен тексеріп, түсінбеген тұсымды нақтылаймын.`,
      ],
      question: {
        prompt,
        choices: [answer, distractor],
        answer,
        explanation: `${answer}. Басқа нұсқа осы оқиғамен расталмайды. Жауапты мәтіндегі әрекетпен салыстыр.`,
      },
      writingFocus: writing,
      teaching: {
        origin: "original-supplementary" as const,
        quarter,
        introduction: `Алдымен «${title}» атауына қарап, қандай сұрақ тууы мүмкін екенін айт. Бұл — TIL үшін жазылған ойдан шығарылған оқу оқиғасы. Оқу мақсаты — ${unit.label.toLocaleLowerCase("kk")} бойынша мағынаны тексеріп, оны жаңа жағдайда қолдану. Өз өмірің туралы жеке ақпарат беруге міндетті емессің.`,
        stages:
          grade <= 2
            ? [
                "Кіріспе және үлгіні мұғаліммен оқу — 7 минут",
                "Сөздік пен оқиғаны бірге талдау — 10 минут",
                "Сұрақ пен тілдік жаттығу — 8 минут",
                "Қысқа жазылым, рөлдік айтылым — 10 минут",
                "Өзіндік тексеру және түзету — 5 минут",
              ]
            : [
                "Мақсат пен бастапқы болжам — 4 минут",
                "Оқылым және сөздікті контексте талдау — 8 минут",
                "Теория, дұрыс/қате үлгіні салыстыру — 8 минут",
                "Жазылым және дәлелді айтылым — 12 минут",
                "Рецензия, түзету, қайталау — 8 минут",
              ],
        prerequisites: unit.prerequisites,
        theory: `${unit.explanation} Осы сабақтағы үлгі: «${correct}» ${feedback}`,
        examples: [correct, ...unit.examples],
        editing: {
          prompt: `Осы сабақтың мағынасы мен тілдік мақсатына сай нұсқаны таңда.`,
          choices: [incorrect, correct],
          answer: correct,
          explanation: feedback,
          knowledgeId,
          type: "error" as const,
        },
        pitfalls: [feedback, ...unit.typicalErrors],
        speaking:
          grade <= 4
            ? `«${title}» оқиғасындағы екі рөлді таңда. Серіктеспен 4 реплика айт: сұрақ, жауап, нақтылау, алғыс. Жауапты мәтіндегі бір белгімен түсіндір.`
            : `«${title}» оқиғасындағы шешімді екі тұрғыдан талқыла. Бірінші рөл ұсынысты түсіндірсін, екінші рөл дәлел мен шектеу туралы сұрасын. 6–8 репликада ${unit.label.toLocaleLowerCase("kk")} үлгісін қолдан. Рөлдерді ауыстыр.`,
        rubric:
          grade <= 2
            ? [
                "Оқиғадағы кім не істегенін атадым",
                "Бір тілдік үлгіні дұрыс қайталадым",
                "Өзім қысқа сөйлем құрастырдым",
                "Көмек алған және түзеткен тұсымды көрсеттім",
              ]
            : grade <= 4
              ? [
                  "Жауапқа мәтіннен тірек көрсете алдым",
                  "Берілген тілдік үлгіні орнымен қолдандым",
                  "Мәтінімді ретімен жаздым",
                  "Бір қатені тауып түзеттім",
                ]
              : [
                  "Негізгі ойды мәтінмен дәлелдедім",
                  "Қолданылған тілдік үлгінің мағынасын түсіндірдім",
                  "Жазылымда мақсат пен құрылымды сақтадым",
                  "Айтылымда нақтылау сұрағына жауап бердім",
                  "Кері байланыспен кемінде бір негізді түзету жасадым",
                ],
        revision: `Жазылымыңнан осы тілдік мақсатқа қатысты бір сөйлемді таңда. Оны «${correct}» үлгісімен салыстыр. Досыңның бір нақтылау сұрағына жауап беріп, өзгерткен жерің мен себебін жаз. Келесі күні оқиғаға қарамай негізгі әрекетті қайта айт.`,
        model: correct,
        writingMinimum: grade <= 2 ? 15 : grade <= 4 ? 40 : 100,
        oralMinimum: grade <= 2 ? 10 : 30,
      },
    };
  },
);
