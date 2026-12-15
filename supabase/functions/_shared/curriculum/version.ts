import { parseCurriculum } from "./parser.ts";
import { canonical } from "./cache.ts";
import type { Curriculum } from "./schema.ts";
export class CurriculumVersionManager {
  private versions = new Map<string, Curriculum>();
  register(input: unknown) {
    const c = parseCurriculum(input),
      key = c.id + "@" + c.version,
      existing = this.versions.get(key);
    if (existing && canonical(c) !== canonical(existing))
      throw Error("Immutable version conflict");
    this.versions.set(key, structuredClone(c));
    return key;
  }
  get(id: string, version: string) {
    const c = this.versions.get(id + "@" + version);
    return c ? structuredClone(c) : null;
  }
}
