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
  await db.exec(
    readFileSync(
      "supabase/migrations/202610190000_legacy_baseline.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync("supabase/migrations/202610200001_til2.sql", "utf8"),
  );
  // Minimal transport shim: SQL policy/trigger tests only, not a WebSocket emulator.
  await db.exec(`create schema realtime;
    create table realtime.messages(extension text, topic text, payload jsonb);
    alter table realtime.messages enable row level security;
    create function realtime.topic() returns text language sql stable as $$select current_setting('test.topic',true)$$;
    create function realtime.send(payload jsonb,event text,topic text,private boolean) returns void language sql as $$insert into realtime.messages values('broadcast',topic,payload)$$;
    grant usage on schema realtime to authenticated;
    grant select on realtime.messages to authenticated;`);
  await db.exec(
    readFileSync("supabase/migrations/202610200002_room_realtime.sql", "utf8"),
  );
  await db.exec(
    readFileSync("supabase/migrations/202610200003_assignments.sql", "utf8"),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200005_live_draft_bounds.sql",
      "utf8",
    ),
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
  it("private invalidation is member-only and never discloses answers", async () => {
    await db.exec("reset role");
    await db.query("select set_config('test.topic',$1,false)", [
      `room:${room}`,
    ]);
    await asUser(student);
    expect(await rpc("can_receive_room", [`room:${room}`])).toBe(true);
    const events = await db.query<{ payload: unknown }>(
      "select payload from realtime.messages",
    );
    expect(events.rows.length).toBeGreaterThan(0);
    expect(
      events.rows.every(
        (r) => JSON.stringify(r.payload) === '{"changed":true}',
      ),
    ).toBe(true);
    await expect(
      db.query("insert into realtime.messages values('broadcast','x','{}')"),
    ).rejects.toThrow();
    await asUser(outsider);
    expect(await rpc("can_receive_room", [`room:${room}`])).toBe(false);
    expect(
      (await db.query("select * from realtime.messages")).rows,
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

describe("class assignment lifecycle", () => {
  let cid: string, aid: string, code: string;
  it("creates class; room membership is not class membership", async () => {
    await asUser(teacher);
    const r = await db.query<{ id: string; invite_code: string }>(
      "insert into public.school_classes(teacher_id,title,grade) values($1,'Synthetic lifecycle',11) returning id,invite_code",
      [teacher],
    );
    cid = r.rows[0].id;
    code = r.rows[0].invite_code;
    aid = (await rpc("create_assignment", [
      cid,
      "Before join",
      "writing",
      "Original task",
      "Draft rubric",
      null,
      null,
    ])) as string;
    await asUser(student);
    expect(JSON.stringify(await rpc("school_dashboard"))).not.toContain(aid);
  });
  it("class join is idempotent, invite stays teacher-only", async () => {
    await asUser(student);
    expect(await rpc("join_school_class", [code])).toBe(cid);
    expect(await rpc("join_school_class", [code])).toBe(cid);
    const view = JSON.stringify(await rpc("school_dashboard"));
    expect(view).toContain(cid);
    expect(view).not.toContain(code);
    expect(
      (await db.query("select * from public.school_classes")).rows,
    ).toHaveLength(0);
  });
  it("only class teacher can assign; subset rejects non-members", async () => {
    await asUser(outsider);
    await expect(
      rpc("create_assignment", [
        cid,
        "Denied",
        "writing",
        "x",
        "x",
        null,
        null,
      ]),
    ).rejects.toThrow("Access denied");
    await asUser(teacher);
    await expect(
      rpc("create_assignment", [
        cid,
        "Invalid subset",
        "writing",
        "x",
        "x",
        null,
        [outsider],
      ]),
    ).rejects.toThrow("Recipients");
    aid = (await rpc("create_assignment", [
      cid,
      "Essay",
      "writing",
      "Original draft prompt",
      "Teacher rubric",
      null,
      [student],
    ])) as string;
  });
  it("student saves, submits, cannot impersonate teacher or overwrite stale version", async () => {
    await asUser(student);
    await rpc("update_assignment_work", [
      aid,
      student,
      0,
      "In Progress",
      "Алғашқы нұсқа",
    ]);
    await expect(
      rpc("update_assignment_work", [
        aid,
        student,
        0,
        "Submitted",
        "duplicate",
      ]),
    ).rejects.toThrow("refresh");
    await expect(
      rpc("update_assignment_work", [
        aid,
        student,
        1,
        "Reviewed",
        "Self approval",
      ]),
    ).rejects.toThrow();
    await rpc("update_assignment_work", [
      aid,
      student,
      1,
      "Submitted",
      "Толық жауап",
    ]);
    await expect(
      rpc("update_assignment_work", [
        aid,
        student,
        2,
        "In Progress",
        "Silent edit",
      ]),
    ).rejects.toThrow("locked");
  });
  it("teacher requests revision; resubmission preserves full history; outsiders excluded", async () => {
    await asUser(teacher);
    await rpc("update_assignment_work", [
      aid,
      student,
      2,
      "Under Review",
      "Тексерілуде",
    ]);
    await rpc("update_assignment_work", [
      aid,
      student,
      3,
      "Revision Requested",
      "Дәлел қосыңыз.",
    ]);
    await asUser(student);
    await rpc("update_assignment_work", [
      aid,
      student,
      4,
      "Submitted",
      "Дәлелмен толықтырылған жауап",
    ]);
    await asUser(teacher);
    await rpc("update_assignment_work", [
      aid,
      student,
      5,
      "Reviewed",
      "Дәлел орынды.",
    ]);
    const history = await rpc("read_assignment_history", [aid, student]);
    expect(history).toBeTruthy();
    const rows = await db.query(
      "select * from public.read_assignment_history($1,$2)",
      [aid, student],
    );
    expect(rows.rows).toHaveLength(7);
    await asUser(outsider);
    expect(
      (
        await db.query("select * from public.read_assignment_history($1,$2)", [
          aid,
          student,
        ])
      ).rows,
    ).toHaveLength(0);
    expect(JSON.stringify(await rpc("school_dashboard"))).not.toContain(aid);
  });
  it("archived class blocks joins and new assignments", async () => {
    await asUser(teacher);
    await db.query(
      "update public.school_classes set archived=true where id=$1",
      [cid],
    );
    await expect(
      rpc("create_assignment", [
        cid,
        "Archived",
        "writing",
        "x",
        "x",
        null,
        null,
      ]),
    ).rejects.toThrow("archived");
    await asUser(outsider);
    expect(await rpc("join_school_class", [code])).toBeNull();
  });
});

it("Live rejects malformed/oversized draft payloads and nullable revision bypass", async () => {
  await asUser(teacher);
  const good = { ...emptyDraft(), status: "reviewed" };
  for (const invalid of [
    { ...good, grade: 12 },
    { ...good, revision: 1.5 },
    { ...good, title: " " },
    { ...good, blocks: [{ ...good.blocks[0], kind: "code" }] },
    { ...good, blocks: [{ ...good.blocks[0], text: "x".repeat(10001) }] },
    { ...good, blocks: [{ ...good.blocks[0], accepted: [{ answer: "bad" }] }] },
    { ...good, blocks: [good.blocks[0], good.blocks[0]] },
    { ...good, blocks: [{ ...good.blocks[0], minutes: 0 }] },
  ])
    await expect(rpc("create_live_room", [invalid])).rejects.toThrow(
      "Invalid lesson",
    );
  const room = await rpc("create_live_room", [good]);
  await expect(
    rpc("control_live_room", [room, "Active", 0, null]),
  ).rejects.toThrow("refresh first");
  await expect(rpc("control_live_room", [room, null, 0, 0])).rejects.toThrow(
    "Invalid transition",
  );
  await expect(
    rpc("control_live_room", [room, "Active", null, 0]),
  ).rejects.toThrow("Invalid transition");
});
