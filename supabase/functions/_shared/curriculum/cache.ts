import type { LessonContext, Lesson } from "./schema.ts";
import { validateContent } from "./validator.ts";
export function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  return (
    "{" +
    Object.entries(value)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => JSON.stringify(k) + ":" + canonical(v))
      .join(",") +
    "}"
  );
}
export async function cacheKey(c: LessonContext) {
  const bytes = new TextEncoder().encode(canonical(c));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return (
    "til-v1-" +
    [...new Uint8Array(digest)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
  );
}
export interface CacheEntry {
  key: string;
  context: LessonContext;
  lesson: Lesson;
  technicalStatus: "passed";
  methodologyStatus: "pending-review";
  createdAt: string;
}
export interface ContentCache {
  get(key: string): Promise<CacheEntry | null>;
  put(entry: CacheEntry): Promise<void>;
}
export class MemoryContentCache implements ContentCache {
  private entries = new Map<string, CacheEntry>();
  async get(key: string) {
    const e = this.entries.get(key);
    return e ? structuredClone(e) : null;
  }
  async put(e: CacheEntry) {
    if (e.key !== (await cacheKey(e.context))) throw Error("Invalid cache key");
    validateContent(e.lesson, e.context);
    this.entries.set(e.key, structuredClone(e));
  }
}
