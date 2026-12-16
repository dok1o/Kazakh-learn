import { mkdir, copyFile } from "node:fs/promises";
const dir = "public/vendor/learning";
await mkdir(dir, { recursive: true });
for (const [from, to] of [
  ["node_modules/tesseract.js/dist/worker.min.js", "ocr-worker.min.js"],
  [
    "node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js",
    "tesseract-core-lstm.wasm.js",
  ],
  [
    "node_modules/@tesseract.js-data/kaz/4.0.0/kaz.traineddata.gz",
    "kaz.traineddata.gz",
  ],
  ["node_modules/pdfjs-dist/build/pdf.worker.min.mjs", "pdf.worker.min.mjs"],
  ["node_modules/tesseract.js/LICENSE.md", "TESSERACT-LICENSE.md"],
  ["node_modules/tesseract.js-core/LICENSE", "CORE-LICENSE"],
  ["node_modules/pdfjs-dist/LICENSE", "PDFJS-LICENSE"],
])
  await copyFile(from, `${dir}/${to}`);
console.log(
  "Same-origin OCR/PDF runtime assets prepared; no image upload or external CDN required.",
);
