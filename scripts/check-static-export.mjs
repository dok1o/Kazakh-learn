// Exercise actual static files at root OR a Pages project prefix, without an SPA fallback.
// Run after the corresponding build: node scripts/check-static-export.mjs /Kazakh-learn
import { createServer } from "node:http";
import { readFile, stat, mkdir, writeFile } from "node:fs/promises";
import { resolve, extname, join } from "node:path";
import { tmpdir } from "node:os";
import { chromium as browserEngine } from "@playwright/test";
import chromium from "@sparticuz/chromium";
import { brotliDecompressSync } from "node:zlib";
import { spawnSync } from "node:child_process";
const base = process.argv[2] ?? "";
if (base && !/^\/[A-Za-z0-9_-]+$/.test(base))
  throw Error("Expected empty root prefix or /project-name");
const out = resolve("out");
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".gz": "application/gzip",
};
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(
      new URL(req.url, "http://static.invalid").pathname,
    );
    if (base && !(path === base || path.startsWith(base + "/"))) {
      res.writeHead(404);
      res.end();
      return;
    }
    let file = resolve(
      out,
      "." + (base ? path.slice(base.length) || "/" : path),
    );
    if (file !== out && !file.startsWith(out + "/"))
      throw Error("Path outside export");
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    const bytes = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[extname(file)] ?? "application/octet-stream",
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});
let browser;
try {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const runtime = join(tmpdir(), "til-browser-runtime");
  await mkdir(runtime, { recursive: true });
  await writeFile(
    join(runtime, "runtime.tar"),
    brotliDecompressSync(
      await readFile(
        new URL(
          "../node_modules/@sparticuz/chromium/bin/al2023.tar.br",
          import.meta.url,
        ),
      ),
    ),
  );
  if (
    spawnSync("tar", ["-xf", join(runtime, "runtime.tar"), "-C", runtime])
      .status !== 0
  )
    throw Error("Browser runtime extraction failed");
  browser = await browserEngine.launch({
    executablePath: await chromium.executablePath(),
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
    env: {
      ...process.env,
      LD_LIBRARY_PATH: `${join(runtime, "lib")}:${tmpdir()}:${process.env.LD_LIBRARY_PATH ?? ""}`,
    },
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const failures = [];
  const page = await browser.newPage({ viewport: { width: 375, height: 900 } });
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400)
      failures.push(`${r.status()} ${new URL(r.url()).pathname}`);
  });
  await page.goto(origin + base + "/", { waitUntil: "networkidle" });
  await page.locator(".direction").nth(1).getByRole("button").click();
  await page.getByLabel("Класс каталога", { exact: true }).selectOption("9");
  await page
    .getByLabel("Поиск по автору, названию, издательству")
    .fill("Мамаева");
  await page
    .getByLabel("Результаты поиска учебников")
    .getByRole("article")
    .filter({ has: page.getByText("М. Мамаева, Ж. Мукашова", { exact: true }) })
    .getByRole("button", { name: "Выбрать учебник", exact: true })
    .click();
  await page
    .getByLabel("Publisher contents metadata", { exact: true })
    .locator("summary")
    .first()
    .click();
  if (!(await page.getByText("978-601-07-1083-2", { exact: false }).count()))
    throw Error("Contents metadata did not mount");
  await page.reload({ waitUntil: "networkidle" });
  // Workspace navigation is intentionally not persisted; selected book is.
  if (await page.locator(".direction").count())
    await page.locator(".direction").nth(1).getByRole("button").click();
  await page
    .getByLabel("Publisher contents metadata", { exact: true })
    .waitFor();
  const assets = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    resources: performance.getEntriesByType("resource").map((r) => ({
      path: new URL(r.name).pathname,
      size: r.transferSize,
      durationMs: Math.round(r.duration),
    })),
    domReadyMs: Math.round(
      performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd,
    ),
  }));
  if (assets.overflow) failures.push("375px horizontal overflow");
  const report = {
    base: base || "/",
    scope:
      "Agent-owned local static-prefix smoke; no Vercel/Pages deployment or independent QA",
    failures,
    ...assets,
  };
  await mkdir(".cache/static-check", { recursive: true });
  await page.screenshot({
    path: `.cache/static-check/${base ? "pages" : "root"}-375.png`,
    fullPage: true,
  });
  await writeFile(
    `.cache/static-check/${base ? "pages" : "root"}.json`,
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    JSON.stringify(
      {
        base: report.base,
        failures,
        domReadyMs: assets.domReadyMs,
        resources: assets.resources.length,
      },
      null,
      2,
    ),
  );
  if (failures.length) process.exitCode = 1;
} finally {
  await browser?.close();
  await new Promise((r) => server.close(r));
}
