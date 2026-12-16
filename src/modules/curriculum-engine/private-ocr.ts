import type { Locale } from "../../lib/i18n.ts";
import { learningText } from "../../lib/learning-i18n.ts";
export interface OcrOptions {
  locale?: Locale;
  signal?: AbortSignal;
  startPage?: number;
  pages?: number;
  onProgress?: (message: string) => void;
}
const asset = (name: string) =>
  `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/vendor/learning/${name}`;
export async function recognizePrivateToc(
  file: File,
  options: OcrOptions = {},
): Promise<string> {
  const t = (key: Parameters<typeof learningText>[1]) =>
    learningText(options.locale ?? "ru", key);
  const signal = options.signal;
  const aborted = () => new DOMException("Recognition cancelled", "AbortError");
  const check = () => {
    if (signal?.aborted) throw aborted();
  };
  const wait = async <T>(operation: Promise<T>): Promise<T> => {
    check();
    if (!signal) return operation;
    let listener: () => void = () => {};
    const stop = new Promise<never>((_, reject) => {
      listener = () => reject(aborted());
      signal.addEventListener("abort", listener, { once: true });
    });
    try {
      return await Promise.race([operation, stop]);
    } finally {
      signal.removeEventListener("abort", listener);
    }
  };
  check();
  if (file.size > 20_000_000) throw Error(t("ocrSize"));
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf && !["image/png", "image/jpeg", "image/webp"].includes(file.type))
    throw Error(t("ocrType"));
  const start = options.startPage ?? 1,
    count = options.pages ?? 2;
  if (
    !Number.isInteger(start) ||
    start < 1 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 3
  )
    throw Error(t("ocrRange"));
  let worker: Awaited<
    ReturnType<(typeof import("tesseract.js"))["createWorker"]>
  > | null = null;
  const recognize = async (canvas: HTMLCanvasElement) => {
    check();
    if (!worker) {
      const { createWorker } = await import("tesseract.js");
      worker = await createWorker("kaz", 1, {
        workerPath: asset("ocr-worker.min.js"),
        corePath: asset("tesseract-core-lstm.wasm.js"),
        langPath: asset(""),
        workerBlobURL: false,
        cacheMethod: "none",
        gzip: true,
        logger: (m) =>
          options.onProgress?.(
            `${t("ocrProgress")}: ${Math.round((m.progress ?? 0) * 100)}%`,
          ),
      });
    }
    check();
    const result = await wait(worker.recognize(canvas));
    return result.data.text;
  };
  let pdf: Awaited<
    ReturnType<(typeof import("pdfjs-dist"))["getDocument"]>["promise"]
  > | null = null;
  try {
    const output: string[] = [];
    if (isPdf) {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = asset("pdf.worker.min.mjs");
      pdf = await pdfjs.getDocument({
        data: await file.arrayBuffer(),
        isEvalSupported: false,
        useSystemFonts: true,
      }).promise;
      check();
      if (start > pdf.numPages) throw Error(t("ocrOutside"));
      for (let n = start; n <= Math.min(pdf.numPages, start + count - 1); n++) {
        check();
        options.onProgress?.(`${t("ocrPage")}: ${n}`);
        const page = await pdf.getPage(n);
        const text = await page.getTextContent();
        const plain = text.items
          .map((i) => ("str" in i ? `${i.str}${i.hasEOL ? "\n" : " "}` : ""))
          .join("");
        if (plain.replace(/\s/g, "").length >= 30) {
          output.push(plain);
          page.cleanup();
          continue;
        }
        const size = page.getViewport({ scale: 1 });
        const scale = Math.min(2, 2200 / Math.max(size.width, size.height));
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        try {
          await page.render({
            canvas,
            canvasContext: canvas.getContext("2d")!,
            viewport,
          }).promise;
          output.push(await recognize(canvas));
        } finally {
          canvas.width = 0;
          canvas.height = 0;
          page.cleanup();
        }
      }
    } else {
      const bitmap = await createImageBitmap(file);
      try {
        if (bitmap.width * bitmap.height > 40_000_000)
          throw Error(t("ocrImageSize"));
        const ratio = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * ratio);
        canvas.height = Math.round(bitmap.height * ratio);
        try {
          canvas
            .getContext("2d")!
            .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          output.push(await recognize(canvas));
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      } finally {
        bitmap.close();
      }
    }
    check();
    const result = output.join("\n").trim();
    if (!result) throw Error(t("ocrEmpty"));
    return result.slice(0, 100000);
  } finally {
    if (worker)
      await (
        worker as Awaited<
          ReturnType<(typeof import("tesseract.js"))["createWorker"]>
        >
      ).terminate();
    if (pdf) await pdf.destroy();
  }
}
