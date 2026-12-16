// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { recognizePrivateToc } from "./private-ocr";
const mocks = vi.hoisted(() => ({
  getDocument: vi.fn(),
  createWorker: vi.fn(),
}));
vi.mock("pdfjs-dist", () => ({
  getDocument: mocks.getDocument,
  GlobalWorkerOptions: {},
}));
vi.mock("tesseract.js", () => ({ createWorker: mocks.createWorker }));
const contents =
  "25. Қазақстандағы экотуризмнің дамуы\n26. Табиғатты қорғау және ортақ жауапкершілік";
function documentFixture(pages = 2) {
  const page = {
    getTextContent: vi.fn(async () => ({
      items: [{ str: contents, hasEOL: true }],
    })),
    cleanup: vi.fn(),
  };
  const pdf = {
    numPages: pages,
    getPage: vi.fn(async () => page),
    destroy: vi.fn(async () => {}),
  };
  mocks.getDocument.mockReturnValue({ promise: Promise.resolve(pdf) });
  return { pdf, page };
}
function file(type = "application/pdf", name = "private.pdf") {
  const f = new File(["synthetic test contents"], name, { type });
  Object.defineProperty(f, "arrayBuffer", {
    value: async () => new ArrayBuffer(1),
  });
  return f;
}
beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
describe("private recognition boundaries and cleanup", () => {
  it("rejects unsupported/oversized input and invalid page ranges before importing workers", async () => {
    await expect(
      recognizePrivateToc(file("text/plain", "x.txt"), { locale: "en" }),
    ).rejects.toThrow("supported");
    const huge = file();
    Object.defineProperty(huge, "size", { value: 20_000_001 });
    await expect(recognizePrivateToc(huge, { locale: "en" })).rejects.toThrow(
      "20 MB",
    );
    for (const options of [
      { pages: 4 },
      { pages: 0 },
      { startPage: 0 },
      { startPage: 1.5 },
      { pages: NaN },
    ])
      await expect(
        recognizePrivateToc(file(), { locale: "en", ...options }),
      ).rejects.toThrow("1 to 3");
    expect(mocks.getDocument).not.toHaveBeenCalled();
    expect(mocks.createWorker).not.toHaveBeenCalled();
  });
  it("reads only requested text-PDF pages in order, without OCR, and destroys document", async () => {
    const { pdf, page } = documentFixture(5);
    expect(await recognizePrivateToc(file(), { startPage: 2, pages: 3 })).toBe(
      [contents, contents, contents].join("\n\n"),
    );
    expect(pdf.getPage.mock.calls).toEqual([[2], [3], [4]]);
    expect(page.cleanup).toHaveBeenCalledTimes(3);
    expect(pdf.destroy).toHaveBeenCalledOnce();
    expect(mocks.createWorker).not.toHaveBeenCalled();
  });
  it("rejects pages outside document without returning earlier private text", async () => {
    const { pdf } = documentFixture(1);
    await expect(
      recognizePrivateToc(file(), { startPage: 2, locale: "en" }),
    ).rejects.toThrow("outside");
    expect(pdf.destroy).toHaveBeenCalledOnce();
    expect(pdf.getPage).not.toHaveBeenCalled();
  });
  it("supports cancellation before any file access", async () => {
    const ac = new AbortController();
    ac.abort();
    await expect(
      recognizePrivateToc(file(), { signal: ac.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(mocks.getDocument).not.toHaveBeenCalled();
  });
  it("terminates active local OCR and closes decoded bitmap when cancelled", async () => {
    const close = vi.fn();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 200, height: 200, close })),
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    const terminate = vi.fn(async () => {}),
      recognize = vi.fn(() => new Promise<never>(() => {}));
    mocks.createWorker.mockResolvedValue({ recognize, terminate });
    const ac = new AbortController(),
      pending = recognizePrivateToc(file("image/png", "private.png"), {
        signal: ac.signal,
      });
    await vi.waitFor(() => expect(recognize).toHaveBeenCalledOnce());
    ac.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(terminate).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
  });
  it("cleans up OCR after poor-quality blank output and never calls a remote OCR substitute", async () => {
    const close = vi.fn();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(async () => ({ width: 200, height: 200, close })),
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    const terminate = vi.fn(async () => {});
    mocks.createWorker.mockResolvedValue({
      recognize: vi.fn(async () => ({ data: { text: "  " } })),
      terminate,
    });
    await expect(
      recognizePrivateToc(file("image/png", "blank.png"), { locale: "en" }),
    ).rejects.toThrow();
    expect(terminate).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
    expect(mocks.createWorker.mock.calls[0][0]).toBe("kaz");
    expect(mocks.createWorker.mock.calls[0][2]).toMatchObject({
      workerBlobURL: false,
      cacheMethod: "none",
    });
    expect(mocks.createWorker.mock.calls[0][2].workerPath).toMatch(
      /\/vendor\/learning\/ocr-worker/,
    );
  });
});
