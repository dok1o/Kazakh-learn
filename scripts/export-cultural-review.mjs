import { mkdirSync, writeFileSync } from "node:fs";
import { culturalModules } from "../src/data/cultural-modules.ts";
const lines = [
  "# TIL Explore — қазақша мәтіннің редакциялық пакеті",
  "",
  "Мәртебе: **тәуелсіз тілдік және мәдени тексеру күтілуде**.",
  "Бұл экспорт адам мақұлдауы емес. Оқиғалар — авторлық оқу мәтіндері, тарихи дерек немесе жалпыға міндетті әдет ережесі емес.",
  "Дыбыс жазбалары жоқ; бұл пакет тыңдалымды растамайды. Транслитерация — көмекші үлгі, ресми стандарт емес.",
  "",
  "Тексеруші: __________  Күні: __________  Шешім: __________",
  "Тексеру: табиғилық; мағына; грамматика; мәдени бейтараптық; жауаптың бірмәнділігі; жасқа/деңгейге сәйкестік.",
];
for (const m of culturalModules) {
  lines.push(
    "",
    `## ${m.title.kk}`,
    `ID: ${m.id} · pending-review`,
    "",
    `Мақсат: ${m.goal.kk}`,
    "",
    "### Оқылым",
    m.story.kk,
    "",
    "### Тілдік тірек",
    m.grammar.kk,
    "",
    "### Сөздік",
  );
  for (const w of m.words)
    lines.push(`- ${w.kz} [${w.tr}]: ${w.meaning.kk}. ${w.example.kk}`);
  lines.push(
    "",
    "### Диалог",
    `- ${m.dialogue[0].kk}`,
    `- ${m.dialogue[1].kk}`,
    `- Балама (дұрыс емес/орынсыз): ${m.dialogue[2].kk}`,
    "",
    "### Үлгі",
    m.model.kk,
    "",
    "### Оқылым сұрағы",
    m.question.kk,
    `Кілт: ${m.answer}`,
    `Түсіндірме: ${m.feedback.kk}`,
    "",
    `Әрі қарай оқу: ${m.source} (осы экспортта дереккөз қайта тексерілген жоқ)`,
    "",
    "Түзету / негіздеме: __________",
  );
}
mkdirSync("docs/review", { recursive: true });
writeFileSync("docs/review/CULTURE_KK.md", lines.join("\n") + "\n");
console.log(
  "Exported 12 pending-review original cultural modules; no personal notes or approvals included.",
);
