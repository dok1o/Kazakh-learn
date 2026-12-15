import {
  cacheKey,
  validateContent,
  type ContentCache,
  type CacheEntry,
} from "./index";
import { contextSchema } from "./index";
// Content only; never credentials, identities, responses or personalised context.
export class BrowserContentCache implements ContentCache {
  constructor(
    private storage: Storage,
    private prefix = "til-base-content-v1:",
  ) {}
  async list(bookId: string) {
    const entries: CacheEntry[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (key?.startsWith(this.prefix)) {
        const e = await this.get(key.slice(this.prefix.length));
        if (e?.context.bookId === bookId) entries.push(e);
      }
    }
    return entries;
  }
  async get(key: string) {
    const raw = this.storage.getItem(this.prefix + key);
    if (!raw) return null;
    try {
      const e = JSON.parse(raw) as CacheEntry;
      const context = contextSchema.parse(e.context);
      if (
        context.variant !== "base" ||
        e.key !== key ||
        (await cacheKey(context)) !== key
      )
        throw Error("Invalid context");
      validateContent(e.lesson, context);
      return e;
    } catch {
      return null;
    }
  }
  async put(e: CacheEntry) {
    if (e.context.variant !== "base")
      throw Error("Personal content cannot enter shared browser cache");
    if (e.key !== (await cacheKey(e.context))) throw Error("Invalid key");
    validateContent(e.lesson, e.context);
    const value = JSON.stringify(e);
    if (value.length > 200000) throw Error("Content cache entry too large");
    const keys = Array.from({ length: this.storage.length }, (_, i) =>
      this.storage.key(i),
    ).filter((k): k is string => !!k && k.startsWith(this.prefix));
    if (!keys.includes(this.prefix + e.key) && keys.length >= 10)
      this.storage.removeItem(keys[0]);
    this.storage.setItem(this.prefix + e.key, value);
  }
}
