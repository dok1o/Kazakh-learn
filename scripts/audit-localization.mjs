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
