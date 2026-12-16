// Reports definite two-language ternaries; does not guess whether prose is Kazakh.
import ts from "typescript";
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((e) =>
        e.isDirectory()
          ? files(`${dir}/${e.name}`)
          : /\.tsx$/.test(e.name)
            ? [`${dir}/${e.name}`]
            : [],
      ),
    )
  ).flat();
}
const findings = [];
for (const path of await files("src")) {
  const text = await readFile(path, "utf8");
  if (path.includes(".test.")) continue;
  const source = ts.createSourceFile(
    path,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  function visit(node) {
    if (ts.isConditionalExpression(node)) {
      const condition = node.condition.getText(source);
      const binary =
        /(?:locale|state\.locale)\s*===\s*"(?:ru|en)"$/.test(condition) ||
        condition === "ru";
      let protectedByNative = false;
      for (let parent = node.parent; parent; parent = parent.parent) {
        if (ts.isFunctionLike(parent)) break;
        if (
          ts.isConditionalExpression(parent) &&
          /locale/.test(parent.condition.getText(source)) &&
          parent.condition.getText(source).includes('"kk"')
        )
          protectedByNative = true;
        if (
          ts.isJsxExpression(parent) &&
          parent.getText(source).includes('locale !== "kk"')
        )
          protectedByNative = true;
      }
      if (
        binary &&
        !protectedByNative &&
        ts.isStringLiteral(node.whenTrue) &&
        ts.isStringLiteral(node.whenFalse)
      ) {
        const at = source.getLineAndCharacterOfPosition(node.getStart(source));
        findings.push({
          path,
          line: at.line + 1,
          reason:
            "Literal interface branch lacks an explicit native-language variant",
          ru: node.whenTrue.text,
          en: node.whenFalse.text,
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
// Dictionary shape is a technical gate, independent of linguistic approval.
const dictionaryErrors = [];
let checkedEntries = 0;
for (const [file, name] of [
  ["src/lib/product-i18n.ts", "strings"],
  ["src/lib/editorial-i18n.ts", "editorialStrings"],
  ["src/lib/learning-i18n.ts", "learningStrings"],
  ["src/lib/i18n.ts", "dict"],
]) {
  const source = ts.createSourceFile(
    file,
    await readFile(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const objects = {};
  const unwrap = (n) =>
    ts.isAsExpression(n) ||
    ts.isSatisfiesExpression(n) ||
    ts.isParenthesizedExpression(n)
      ? unwrap(n.expression)
      : n;
  for (const statement of source.statements)
    if (ts.isVariableStatement(statement))
      for (const d of statement.declarationList.declarations) {
        if (d.initializer) {
          const obj = unwrap(d.initializer);
          if (ts.isObjectLiteralExpression(obj))
            objects[d.name.getText(source)] = obj;
        }
      }
  const props = (obj) =>
    new Map(
      obj.properties
        .filter(ts.isPropertyAssignment)
        .map((p) => [
          ts.isStringLiteral(p.name) ? p.name.text : p.name.getText(source),
          p.initializer,
        ]),
    );
  const fail = (key) =>
    dictionaryErrors.push(
      `${file}:${key}: missing, empty or invalid translation`,
    );
  if (!objects[name]) {
    fail(name);
    continue;
  }
  if (name === "dict") {
    const locales = props(objects.dict);
    const en = props(locales.get("en")),
      ru = props(locales.get("ru")),
      kk = props(objects.kk);
    if (objects.kk.properties.some(ts.isSpreadAssignment))
      dictionaryErrors.push(
        `${file}: Kazakh dictionary must not inherit another language`,
      );
    for (const key of en.keys()) {
      for (const lang of [en, ru, kk]) {
        const value = lang.get(key);
        if (!value || !ts.isStringLiteral(value) || !value.text.trim())
          fail(key);
      }
      checkedEntries++;
    }
    for (const lang of [ru, kk])
      for (const key of lang.keys())
        if (!en.has(key)) dictionaryErrors.push(`${file}: unknown key ${key}`);
  } else
    for (const [key, value] of props(objects[name])) {
      checkedEntries++;
      if (
        !ts.isArrayLiteralExpression(value) ||
        value.elements.length !== 3 ||
        value.elements.some((v) => !ts.isStringLiteral(v) || !v.text.trim())
      )
        fail(key);
    }
}
const report = {
  scope:
    "AST dictionary completeness and binary literal locale branch audit; dynamic data and linguistic quality require separate scenario review",
  linguisticApproval: false,
  checkedDictionaryEntries: checkedEntries,
  dictionaryErrors,
  unresolvedBinaryLocaleBranches: findings.length,
  findings,
};
await mkdir(".cache", { recursive: true });
await writeFile(
  ".cache/localization-audit.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  `${findings.length} unresolved binary literal locale branches. This technical result is not linguistic approval. See .cache/localization-audit.json`,
);
if (
  dictionaryErrors.length ||
  (process.argv.includes("--strict") && findings.length)
)
  process.exitCode = 1;
console.log(
  `${checkedEntries} dictionary entries checked, ${dictionaryErrors.length} completeness errors.`,
);
for (const error of dictionaryErrors) console.error(error);

// One review export, not a second readiness registry. Includes inline UI candidates
// as well as locale dictionaries; educational Kazakh text is not auto-translated.
const ui = [];
for (const path of await files("src")) {
  const text = await readFile(path, "utf8");
  const source = ts.createSourceFile(
    path,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  function visit(n) {
    let value;
    if (ts.isJsxText(n)) value = n.text.replace(/\s+/g, " ").trim();
    else if (
      ts.isJsxAttribute(n) &&
      ["aria-label", "alt", "placeholder", "title"].includes(
        n.name.getText(source),
      ) &&
      n.initializer &&
      ts.isStringLiteral(n.initializer)
    )
      value = n.initializer.text;
    else if (
      ts.isCallExpression(n) &&
      ["t", "l", "p", "editorialText", "setMessage", "setError"].includes(
        n.expression.getText(source),
      )
    ) {
      const values = n.arguments
        .filter(
          (a) => ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a),
        )
        .map((a) => a.text);
      if (values.length) value = values.join(" | ");
    }
    if (value && /[\p{L}]/u.test(value)) {
      const at = source.getLineAndCharacterOfPosition(n.getStart(source));
      ui.push({ file: path, line: at.line + 1, text: value });
    }
    ts.forEachChild(n, visit);
  }
  visit(source);
}
const esc = (s) => s.replace(/\|/g, "\\|").replace(/[\r\n]/g, " ");
const lines = [
  "# Interface language review export",
  "",
  "Machine inventory; NOT independent linguistic approval. Inline UI, accessibility labels and translation/error call candidates follow. Strings in educational source texts remain in Kazakh intentionally. Dynamic computed errors and dictionary coverage still need scenario review. No learner/private imported content is included.",
  "",
  "| Source | UI candidate / locale variants | Review |",
  "|---|---|---|",
  ...ui.map((r) => `| ${r.file}:${r.line} | ${esc(r.text)} | pending |`),
];
for (const name of [
  "src/lib/product-i18n.ts",
  "src/lib/editorial-i18n.ts",
  "src/lib/i18n.ts",
  "src/lib/learning-i18n.ts",
]) {
  const text = await readFile(name, "utf8");
  lines.push("", `## ${name}`, "", "```typescript", text, "```");
}
await mkdir("docs/review", { recursive: true });
await writeFile(
  "docs/review/INTERFACE_LANGUAGE_REVIEW.md",
  lines.join("\n") + "\n",
);
console.log(
  `Exported ${ui.length} UI candidates plus shared dictionaries for independent review.`,
);
