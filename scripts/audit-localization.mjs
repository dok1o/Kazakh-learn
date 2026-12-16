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
  if (!/\bru\s*=\s*state\.locale\s*!==\s*"en"/.test(text)) continue;
  const source = ts.createSourceFile(
    path,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  function visit(node) {
    if (
      ts.isConditionalExpression(node) &&
      node.condition.getText(source) === "ru"
    ) {
      const at = source.getLineAndCharacterOfPosition(node.getStart(source));
      findings.push({
        path,
        line: at.line + 1,
        reason: "Kazakh locale follows the same branch as Russian",
        ru: node.whenTrue.getText(source).slice(0, 180),
        en: node.whenFalse.getText(source).slice(0, 180),
      });
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
const report = {
  scope:
    "AST audit of ru=state.locale!==en ternaries only; inline strings and other patterns still require manual audit",
  linguisticApproval: false,
  unresolvedBinaryLocaleBranches: findings.length,
  findings,
};
await mkdir(".cache", { recursive: true });
await writeFile(
  ".cache/localization-audit.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  `${findings.length} unresolved binary-locale branches. Full Kazakh localization is NOT complete. See .cache/localization-audit.json`,
);
if (process.argv.includes("--strict") && findings.length) process.exitCode = 1;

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
