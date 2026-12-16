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
  await db.exec(`create schema auth;create table auth.users(id uuid primary key);create role authenticated;create role anon;create role service_role;
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 grant usage on schema public,auth to authenticated;grant execute on function auth.uid() to authenticated;`);
  // Model hosted Supabase's explicit default grants, not just PostgreSQL PUBLIC.
  await db.exec(
    "alter default privileges in schema public grant execute on functions to anon,authenticated,service_role",
  );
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
      "supabase/migrations/202610200004_curriculum_engine.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200005_live_draft_bounds.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200006_editorial_workflow.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200007_class_management.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync("supabase/migrations/202610200008_live_roster.sql", "utf8"),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200009_account_erasure.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200010_generated_review_roles.sql",
      "utf8",
    ),
  );
  await db.exec(
    readFileSync("supabase/migrations/202610200011_snapshot_sync.sql", "utf8"),
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200012_explicit_rpc_grants.sql",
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

it("version-bound independent editorial review, permissions and immutable publication", async () => {
  const checks = {
    objectives: true,
    language: true,
    age: true,
    answers: true,
    permissions: true,
    audio: true,
  };
  await asUser(student);
  await expect(
    rpc("save_editorial_material", [null, 0, emptyDraft()]),
  ).rejects.toThrow("Teacher role");
  await asUser(teacher);
  const id = await rpc("save_editorial_material", [
    null,
    0,
    { ...emptyDraft(), status: "reviewed" },
  ]);
  let list = (await rpc("read_editorial_materials")) as any;
  expect(list.materials.find((m: any) => m.id === id).status).toBe("Draft");
  await expect(
    rpc("transition_editorial_material", [id, null, "submit", "Review", {}]),
  ).rejects.toThrow("refresh first");
  await rpc("transition_editorial_material", [
    id,
    1,
    "submit",
    "Please review objectives",
    {},
  ]);
  await expect(
    rpc("transition_editorial_material", [
      id,
      1,
      "approve",
      "I approve",
      checks,
    ]),
  ).rejects.toThrow("Independent reviewer");
  await asUser(outsider);
  expect(((await rpc("read_editorial_materials")) as any).materials).toEqual(
    [],
  );
  await expect(
    rpc("save_editorial_material", [id, 1, emptyDraft()]),
  ).rejects.toThrow("Access denied");
  await db.exec("reset role");
  await db.query(
    "insert into public.platform_roles(user_id,role) values($1,'methodist')",
    [outsider],
  );
  await asUser(outsider);
  await expect(
    rpc("transition_editorial_material", [id, 1, "approve", "Checked", {}]),
  ).rejects.toThrow("checks required");
  await rpc("transition_editorial_material", [
    id,
    1,
    "request-changes",
    "Clarify examples",
    {},
  ]);
  await asUser(teacher);
  await rpc("save_editorial_material", [id, 1, emptyDraft()]);
  await expect(
    rpc("transition_editorial_material", [id, 1, "submit", "Stale", {}]),
  ).rejects.toThrow("refresh first");
  await rpc("transition_editorial_material", [id, 2, "submit", "Revised", {}]);
  await asUser(outsider);
  await rpc("transition_editorial_material", [
    id,
    2,
    "approve",
    "Six checks completed",
    checks,
  ]);
  await expect(
    rpc("transition_editorial_material", [id, 2, "publish", "Publish", {}]),
  ).rejects.toThrow("Administrator");
  await db.exec("reset role");
  await db.query(
    "insert into public.platform_roles(user_id,role) values($1,'administrator')",
    [outsider],
  );
  await asUser(outsider);
  await rpc("transition_editorial_material", [
    id,
    2,
    "publish",
    "Publish approved revision",
    {},
  ]);
  const published = (await rpc("read_published_editorial")) as any[];
  expect(published.find((x) => x.id === id).revision).toBe(2);
  await asUser(teacher);
  await rpc("save_editorial_material", [
    id,
    2,
    { ...emptyDraft(), title: "Unreviewed secret revision" },
  ]);
  expect(
    ((await rpc("read_editorial_materials")) as any).materials.find(
      (x: any) => x.id === id,
    ).status,
  ).toBe("Draft");
  expect(
    ((await rpc("read_published_editorial")) as any[]).find((x) => x.id === id)
      .draft.title,
  ).not.toBe("Unreviewed secret revision");
  await asUser(student);
  expect(((await rpc("read_editorial_materials")) as any).materials).toEqual(
    [],
  );
  expect(await rpc("read_published_editorial")).toEqual([]);
  await expect(
    db.query(
      "update public.editorial_materials set status='Approved' where id=$1",
      [id],
    ),
  ).resolves.toMatchObject({ affectedRows: 0 });
  await db.exec("reset role");
  await expect(
    db.query(
      "update public.editorial_versions set draft='{}' where material_id=$1",
      [id],
    ),
  ).rejects.toThrow("immutable");
});

it("class management rotates invitations, shares a topic and revokes removed membership", async () => {
  await asUser(teacher);
  const c = await db.query<{ id: string }>(
    "insert into public.school_classes(teacher_id,title,grade) values($1,'Synthetic management',7) returning id",
    [teacher],
  );
  const id = c.rows[0].id;
  let d = (await rpc("school_dashboard")) as any;
  const code = d.classes.find((c: any) => c.id === id).inviteCode;
  await asUser(student);
  await rpc("join_school_class", [code]);
  await expect(
    rpc("manage_school_class", [id, 0, "topic", "Қала"]),
  ).rejects.toThrow("teacher required");
  await asUser(teacher);
  await rpc("manage_school_class", [id, 0, "topic", "Қала"]);
  await expect(
    rpc("manage_school_class", [id, 0, "rename", "Stale"]),
  ).rejects.toThrow("refresh first");
  const a = await rpc("create_assignment", [
    id,
    "Reading",
    "reading",
    "Read",
    "Evidence",
    null,
    null,
  ]);
  await rpc("edit_assignment", [
    a,
    "Reading revised",
    "Read twice",
    "Evidence",
    null,
  ]);
  await rpc("manage_school_class", [id, 1, "rotate-invite", ""]);
  await asUser(student);
  d = (await rpc("school_dashboard")) as any;
  expect(d.classes.find((c: any) => c.id === id).currentTopic).toBe("Қала");
  expect(d.classes.find((c: any) => c.id === id).inviteCode).toBeNull();
  expect(await rpc("join_school_class", [code])).toBeNull();
  await expect(
    rpc("update_assignment_work", [a, student, null, "Submitted", "Response"]),
  ).rejects.toThrow("version and status");
  await rpc("update_assignment_work", [
    a,
    student,
    0,
    "In Progress",
    "My draft",
  ]);
  await asUser(teacher);
  await expect(
    rpc("edit_assignment", [a, "Changed", "Changed", "Changed", null]),
  ).rejects.toThrow("already started");
  await rpc("manage_school_class", [id, 2, "remove-member", student]);
  await asUser(student);
  d = (await rpc("school_dashboard")) as any;
  expect(d.classes.some((c: any) => c.id === id)).toBe(false);
  expect(d.assignments.some((x: any) => x.id === a)).toBe(false);
  await expect(
    rpc("update_assignment_work", [a, student, 1, "Submitted", "Response"]),
  ).rejects.toThrow("Access denied");
});

it("Live roster exposes member responses only to room owner, never another teacher/student", async () => {
  await asUser(teacher);
  const draft = { ...emptyDraft(), status: "reviewed" };
  draft.blocks[0].accepted = [];
  const room = await rpc("create_live_room", [draft]);
  const initial = (await rpc("read_live_room", [room])) as any;
  await asUser(student);
  await rpc("join_live_room", [initial.code]);
  expect(((await rpc("read_live_room", [room])) as any).roster).toBeNull();
  await asUser(teacher);
  await rpc("control_live_room", [room, "Active", 0, 0]);
  await asUser(student);
  await rpc("submit_live_answer", [room, 0, "Менің дәлелім."]);
  await rpc("submit_live_answer", [
    room,
    0,
    "Duplicate cannot replace original",
  ]);
  await asUser(teacher);
  let view = (await rpc("read_live_room", [room])) as any;
  expect(view.roster).toHaveLength(1);
  expect(view.roster[0].response).toBe("Менің дәлелім.");
  expect(view.roster[0].correct).toBeNull();
  await rpc("control_live_room", [room, "Paused", 0, 1]);
  await asUser(student);
  expect(((await rpc("read_live_room", [room])) as any).roster).toBeNull();
  await expect(rpc("submit_live_answer", [room, 0, "Paused"])).rejects.toThrow(
    "closed",
  );
  await asUser(outsider);
  await expect(rpc("read_live_room", [room])).rejects.toThrow("Access denied");
  await expect(rpc("read_live_room_base", [room])).rejects.toThrow(
    "permission denied",
  );
});

it("account erasure cascades private editorial content and does not leave identity FK blockers", async () => {
  const user = "44444444-4444-4444-8444-444444444444";
  await db.exec("reset role");
  await db.query("insert into auth.users values($1)", [user]);
  await db.query(
    "insert into public.platform_roles(user_id,role) values($1,'teacher')",
    [user],
  );
  await asUser(user);
  const id = await rpc("save_editorial_material", [null, 0, emptyDraft()]);
  await db.exec("reset role");
  await db.query("delete from auth.users where id=$1", [user]);
  expect(
    (
      await db.query("select * from public.editorial_materials where id=$1", [
        id,
      ])
    ).rows,
  ).toEqual([]);
  expect(
    (
      await db.query(
        "select * from public.editorial_versions where material_id=$1",
        [id],
      )
    ).rows,
  ).toEqual([]);
});

it("generated cache reviews cannot be self-approved by teachers or methodists", async () => {
  const key = "til-v1-" + "a".repeat(64);
  await db.exec("reset role");
  await rpc("enqueue_curriculum_job", [key, teacher, {}]);
  await db.query(
    "insert into public.curriculum_content(cache_key,context,lesson,technical_status) values($1,'{}','{}','passed')",
    [key],
  );
  await asUser(teacher);
  await expect(rpc("review_curriculum_content", [key, true])).rejects.toThrow(
    "methodist",
  );
  await db.exec("reset role");
  await db.query(
    "insert into public.platform_roles(user_id,role) values($1,'methodist')",
    [teacher],
  );
  await asUser(teacher);
  await expect(rpc("review_curriculum_content", [key, true])).rejects.toThrow(
    "Independent reviewer",
  );
  await asUser(outsider);
  await expect(rpc("review_curriculum_content", [key, null])).rejects.toThrow(
    "Explicit review",
  );
  await rpc("review_curriculum_content", [key, true]);
});

it("personal sync requires identity, isolates payloads and rejects stale revisions without overwrites", async () => {
  await asUser(student);
  const first = await rpc("sync_learner_snapshot", [
    1,
    { synthetic: "student-v2" },
  ]);
  expect(first).toEqual({ status: "saved", revision: 2 });
  expect(
    await rpc("sync_learner_snapshot", [
      1,
      { synthetic: "stale-other-device" },
    ]),
  ).toEqual({ status: "conflict" });
  expect(
    (
      await db.query<{ payload: unknown }>(
        "select payload from public.learner_snapshots",
      )
    ).rows[0].payload,
  ).toEqual({ synthetic: "student-v2" });
  await db.query(
    "update public.learner_snapshots set payload='{}' where user_id=$1",
    [student],
  );
  expect(
    (
      await db.query<{ payload: unknown }>(
        "select payload from public.learner_snapshots",
      )
    ).rows[0].payload,
  ).toEqual({ synthetic: "student-v2" });
  await asUser(outsider);
  expect(
    (
      await db.query(
        "select * from public.learner_snapshots where user_id=$1",
        [student],
      )
    ).rows,
  ).toEqual([]);
  expect(
    await rpc("sync_learner_snapshot", [0, { synthetic: "outsider" }]),
  ).toEqual({ status: "saved", revision: 1 });
  await expect(rpc("sync_learner_snapshot", [null, {}])).rejects.toThrow(
    "Invalid snapshot",
  );
  await expect(rpc("sync_learner_snapshot", [1, []])).rejects.toThrow(
    "Invalid snapshot",
  );
  await asUser("");
  await expect(rpc("sync_learner_snapshot", [0, {}])).rejects.toThrow(
    "Authentication required",
  );
});

it("synthetic seed is idempotent and refuses a project with non-test identities", async () => {
  await db.exec("reset role; alter table auth.users add column email text;");
  await db.query(
    "update auth.users set email=case id when $1 then 'teacher@til-test.invalid' when $2 then 'student@til-test.invalid' else 'outsider@til-test.invalid' end",
    [teacher, student],
  );
  await db.query(
    "insert into auth.users(id,email) values('55555555-5555-4555-8555-555555555555','methodist@til-test.invalid'),('66666666-6666-4666-8666-666666666666','administrator@til-test.invalid')",
  );
  const seed = readFileSync("supabase/seed.sql", "utf8");
  await db.exec(seed);
  await db.exec(seed);
  expect(
    (
      await db.query(
        "select * from public.platform_roles where user_id='55555555-5555-4555-8555-555555555555' and role='methodist'",
      )
    ).rows,
  ).toHaveLength(1);
  await db.query(
    "update auth.users set email='non-test@example.invalid' where id=$1",
    [student],
  );
  await expect(db.exec(seed)).rejects.toThrow("non-test identities");
});

it("hosted default function ACLs cannot expose service jobs or internal base RPCs", async () => {
  await db.exec("reset role");
  const r = await db.query<{
    anon: boolean;
    auth: boolean;
    service: boolean;
    client: boolean;
    internal: boolean;
  }>(`select
    has_function_privilege('anon','public.sync_learner_snapshot(integer,jsonb)','execute') as anon,
    has_function_privilege('authenticated','public.claim_curriculum_job()','execute') as auth,
    has_function_privilege('service_role','public.claim_curriculum_job()','execute') as service,
    has_function_privilege('authenticated','public.sync_learner_snapshot(integer,jsonb)','execute') as client,
    has_function_privilege('authenticated','public.read_live_room_base(uuid)','execute') as internal`);
  expect(r.rows[0]).toEqual({
    anon: false,
    auth: false,
    service: true,
    client: true,
    internal: false,
  });
});
