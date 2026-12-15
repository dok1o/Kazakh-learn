import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { emptyDraft } from "./model";
// Embedded real PostgreSQL engine. Supabase JWT identity is simulated explicitly;
// this is NOT a claim of live Supabase or physical-device verification.
const db = new PGlite();
const teacher = "11111111-1111-4111-8111-111111111111",
  student = "22222222-2222-4222-8222-222222222222",
  outsider = "33333333-3333-4333-8333-333333333333";
async function asUser(id: string) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await db.exec("set role authenticated");
}
async function rpc(name: string, args: unknown[] = []) {
  const params = args.map((_, i) => `$${i + 1}`).join(",");
  const r = await db.query<Record<string, unknown>>(
    `select public.${name}(${params}) as result`,
    args,
  );
  return r.rows[0].result;
}
beforeAll(async () => {
  await db.exec(`create schema auth;create table auth.users(id uuid primary key);create role authenticated;create role anon;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema public,auth to authenticated;grant execute on function auth.uid() to authenticated;`);
  await db.exec(readFileSync("supabase/schema.sql", "utf8"));
  await db.exec(
    readFileSync("supabase/migrations/202610200001_til2.sql", "utf8"),
  );
  await db.exec(
    "grant select,insert,update,delete on all tables in schema public to authenticated;grant usage on all sequences in schema public to authenticated;",
  );
  await db.query("insert into auth.users values ($1),($2),($3)", [
    teacher,
    student,
    outsider,
  ]);
  await db.query(
    "insert into public.platform_roles(user_id,role) values($1,'teacher'),($2,'teacher')",
    [teacher, outsider],
  );
}, 30000);
afterAll(async () => {
  await db.close();
});
describe("database migrations and server authorisation", () => {
  let room: string;
  it("student cannot self-assign teacher role", async () => {
    await asUser(student);
    expect(await rpc("is_teacher")).toBe(false);
    await expect(
      db.query("insert into public.platform_roles values($1,'teacher',now())", [
        student,
      ]),
    ).rejects.toThrow();
  });
  it("teacher creates reviewed room, no student can create it", async () => {
    const d = { ...emptyDraft(), status: "reviewed" };
    d.blocks[0].accepted = ["Қала"];
    d.blocks[0].text = "Translate city";
    await asUser(student);
    await expect(rpc("create_live_room", [d])).rejects.toThrow(
      "Verified teacher",
    );
    await asUser(teacher);
    room = (await rpc("create_live_room", [d])) as string;
    expect(room).toMatch(/^[\da-f-]{36}$/);
  });
  it("unrelated teacher cannot read or control the room", async () => {
    await asUser(outsider);
    await expect(rpc("read_live_room", [room])).rejects.toThrow(
      "Access denied",
    );
    await expect(
      rpc("control_live_room", [room, "Active", 0, 0]),
    ).rejects.toThrow("Access denied");
  });
  it("join is idempotent, student projection never leaks answer keys", async () => {
    await asUser(teacher);
    const teacherView = (await rpc("read_live_room", [room])) as {
      code: string;
    };
    await asUser(student);
    expect(await rpc("join_live_room", [teacherView.code])).toBe(room);
    expect(await rpc("join_live_room", [teacherView.code])).toBe(room);
    const result = (await rpc("read_live_room", [room])) as {
      participants: number;
      task: unknown;
    };
    expect(result.participants).toBe(1);
    expect(result.task).toBeNull();
    expect(JSON.stringify(result)).not.toContain("Қала");
    expect(
      (await db.query("select * from public.teacher_lesson_versions")).rows,
    ).toHaveLength(0);
  });
  it("rejects answers while in Lobby and prevents stale teacher commands", async () => {
    await asUser(student);
    await expect(rpc("submit_live_answer", [room, 0, "Қала"])).rejects.toThrow(
      "closed",
    );
    await asUser(teacher);
    await rpc("control_live_room", [room, "Active", 0, 0]);
    await expect(
      rpc("control_live_room", [room, "Paused", 0, 0]),
    ).rejects.toThrow("refresh");
  });
  it("server grades independently, preserves first answer and keeps Қ distinct from К", async () => {
    await asUser(student);
    await rpc("submit_live_answer", [room, 0, "Кала"]);
    await rpc("submit_live_answer", [room, 0, "Қала"]);
    const view = await rpc("read_live_room", [room]);
    expect(JSON.stringify(view)).not.toContain("accepted");
    expect(JSON.stringify(view)).not.toContain("Қала");
    await asUser(teacher);
    const report = (
      (await rpc("read_live_room", [room])) as {
        report: { responses: number; correct: number }[];
      }
    ).report;
    expect(report[0].responses).toBe(1);
    expect(report[0].correct).toBe(0);
  });
  it("prevents answers after finish", async () => {
    await asUser(teacher);
    await rpc("control_live_room", [room, "Finished", 0, 1]);
    await asUser(student);
    await expect(rpc("submit_live_answer", [room, 0, "Қала"])).rejects.toThrow(
      "closed",
    );
  });
  it("snapshots are isolated and initial transfer cannot duplicate", async () => {
    await asUser(student);
    await db.query(
      "insert into public.learner_snapshots(user_id,payload) values($1,'{}')",
      [student],
    );
    await expect(
      db.query(
        "insert into public.learner_snapshots(user_id,payload) values($1,'{}')",
        [student],
      ),
    ).rejects.toThrow();
    await asUser(outsider);
    expect(
      (await db.query("select * from public.learner_snapshots")).rows,
    ).toHaveLength(0);
  });
  it("limits code guessing with persisted failed joins", async () => {
    await asUser(outsider);
    for (let i = 0; i < 11; i++)
      expect(await rpc("join_live_room", ["00000000"])).toBeNull();
    await db.exec("reset role");
    const result = await db.query<{ n: number }>(
      "select count(*)::int n from public.room_join_attempts where user_id=$1",
      [outsider],
    );
    expect(result.rows[0].n).toBe(10);
  });
  it("limits AI generation on the server and rejects students", async () => {
    await asUser(student);
    await expect(rpc("reserve_ai_request")).rejects.toThrow("Verified teacher");
    await asUser(teacher);
    for (let i = 0; i < 20; i++)
      expect(await rpc("reserve_ai_request")).toBeTruthy();
    await expect(rpc("reserve_ai_request")).rejects.toThrow("limit");
  });
  it("isolates teacher classes", async () => {
    await asUser(teacher);
    await db.query(
      "insert into public.school_classes(teacher_id,title,grade) values($1,'Pilot class',11)",
      [teacher],
    );
    await asUser(outsider);
    expect(
      (await db.query("select * from public.school_classes")).rows,
    ).toHaveLength(0);
    await expect(
      db.query(
        "insert into public.school_classes(teacher_id,title,grade) values($1,'Not mine',11)",
        [teacher],
      ),
    ).rejects.toThrow();
  });
});
