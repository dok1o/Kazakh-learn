// Real managed Auth/PostgREST/Realtime only. Never uses SQL auth identities or API mocks.
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
const url = process.env.TIL_STAGING_SUPABASE_URL;
const key = process.env.TIL_STAGING_PUBLISHABLE_KEY;
const secret = process.env.TIL_STAGING_SERVICE_KEY;
const origin = process.env.TIL_STAGING_URL;
const clients = {},
  identities = {},
  created = [],
  results = [];
let admin, room, classId, assignment, material;
const run = randomUUID();
const draft = {
  version: 1,
  id: run,
  revision: 1,
  title: "SYNTHETIC QA ONLY — Қазақ тілі",
  grade: 11,
  objectives: "Синтетикалық техникалық тексеру; әдістемелік мақұлдау емес.",
  status: "reviewed",
  blocks: [
    {
      id: "synthetic-reading",
      kind: "reading",
      title: "SYNTHETIC",
      text: "Қазақстан — менің елім.",
      accepted: ["Қазақстан"],
      explanation: "Синтетикалық тексеру.",
      minutes: 2,
    },
  ],
};
function value(r, label) {
  assert.equal(!!r.error, false, label);
  return r.data;
}
async function rpc(role, name, args = {}) {
  return value(await clients[role].rpc(name, args), `${name} must succeed`);
}
async function check(name, fn) {
  try {
    await fn();
    results.push({ name, passed: true });
  } catch (e) {
    results.push({ name, passed: false });
    throw e;
  }
}
before(
  async () => {
    assert.equal(
      url,
      "https://mffvrgbwszdyasiumrso.supabase.co",
      "Only known isolated staging permitted",
    );
    assert.ok(
      secret,
      "Owner must set GitHub Actions secret TIL_STAGING_SERVICE_KEY for this staging only; do not paste it into chat",
    );
    admin = createClient(url, secret, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    for (const role of [
      "teacher",
      "student",
      "student2",
      "outsider",
      "methodist",
      "administrator",
    ]) {
      const password = randomUUID() + randomUUID();
      const email = `qa-${run}-${role}@til-test.invalid`;
      const user = value(
        await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { synthetic: true },
        }),
        "Synthetic Auth Admin createUser",
      ).user;
      created.push(user.id);
      identities[role] = { id: user.id, email, password };
      clients[role] = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      value(
        await clients[role].auth.signInWithPassword({ email, password }),
        "Actual password sign-in",
      );
    }
    value(
      await admin
        .from("platform_roles")
        .insert(
          ["teacher", "methodist", "administrator"].map((role) => ({
            user_id: identities[role].id,
            role,
          })),
        ),
      "Assign isolated synthetic test roles",
    );
  },
  { timeout: 120000 },
);
after(
  async () => {
    for (const c of Object.values(clients)) {
      await c.removeAllChannels();
      await c.auth.signOut();
    }
    // Delete only identities created by this invocation, never pre-existing resources.
    for (const id of created) {
      const r = await admin.auth.admin.deleteUser(id);
      if (r.error) results.push({ name: "synthetic cleanup", passed: false });
    }
    console.log(
      "::notice title=Staging authenticated assertions::" +
        JSON.stringify({ serviceCredentialPresent: !!secret, results }),
    );
    await mkdir(".cache/staging-results", { recursive: true });
    await writeFile(
      ".cache/staging-results/authenticated-api.json",
      JSON.stringify(
        {
          commit: process.env.GITHUB_SHA,
          results,
          limitations: [
            "Admin-confirmed synthetic identities do not verify SMTP delivery or Google OAuth.",
            "API tests do not replace browser persona acceptance.",
          ],
        },
        null,
        2,
      ),
    );
  },
  { timeout: 120000 },
);
test("Real Auth, sessions and isolated role grants", async () =>
  check("Auth sessions and roles", async () => {
    assert.ok(
      value(await clients.student.auth.getUser(), "Authenticated getUser").user
        .id === identities.student.id,
    );
    assert.equal(await rpc("student", "is_teacher"), false);
    assert.equal(await rpc("teacher", "is_platform_admin"), false);
    assert.equal(await rpc("methodist", "is_platform_admin"), false);
    assert.ok(
      (
        await clients.student
          .from("platform_roles")
          .insert({ user_id: identities.student.id, role: "administrator" })
      ).error,
      "Student cannot promote self",
    );
    value(
      await clients.student.auth.refreshSession(),
      "Refresh actual session",
    );
    // Admin recovery link generation checks configuration, NOT inbox delivery.
    value(
      await admin.auth.admin.generateLink({
        type: "recovery",
        email: identities.student.email,
        options: { redirectTo: origin + "/" },
      }),
      "Generate real recovery link",
    );
  }));
test("Snapshot CAS, retry, account isolation and school-position preservation", async () =>
  check("Snapshot CAS and isolation", async () => {
    const payload = {
      synthetic: true,
      schoolPosition: { bookId: "qa-book", topicNumber: 25 },
      completed: [],
    };
    const first = await rpc("student", "sync_learner_snapshot", {
      p_expected: 0,
      p_payload: payload,
    });
    assert.equal(first.status, "saved");
    assert.equal(first.revision, 1);
    const other = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    value(
      await other.auth.signInWithPassword(identities.student),
      "Second real session",
    );
    try {
      assert.equal(
        value(
          await other.rpc("sync_learner_snapshot", {
            p_expected: 1,
            p_payload: { ...payload, note: "device2" },
          }),
          "Second device CAS",
        ).status,
        "saved",
      );
      assert.equal(
        (
          await rpc("student", "sync_learner_snapshot", {
            p_expected: 1,
            p_payload: { ...payload, note: "stale" },
          })
        ).status,
        "conflict",
      );
      const rows = value(
        await clients.outsider.from("learner_snapshots").select("payload"),
        "Outsider RLS read",
      );
      assert.equal(rows.length, 0);
      assert.ok(
        (
          await clients.outsider
            .from("learner_snapshots")
            .insert({ user_id: identities.student.id, payload: {} })
        ).error,
        "Cross-user insert denied",
      );
      const current = value(
        await clients.student
          .from("learner_snapshots")
          .select("payload")
          .single(),
        "Read own snapshot",
      );
      assert.equal(current.payload.schoolPosition.topicNumber, 25);
      assert.deepEqual(current.payload.completed, []);
    } finally {
      await other.auth.signOut();
    }
  }));
test("Classroom assignment / review / resubmission / immutable history", async () =>
  check("Classroom lifecycle", async () => {
    const c = value(
      await clients.teacher
        .from("school_classes")
        .insert({
          title: "SYNTHETIC " + run,
          teacher_id: identities.teacher.id,
          grade: 11,
          program_id: "manual",
        })
        .select()
        .single(),
      "Teacher creates class",
    );
    classId = c.id;
    assert.equal(
      await rpc("student", "join_school_class", { p_code: c.invite_code }),
      classId,
    );
    const outsider = value(
      await clients.outsider
        .from("school_classes")
        .select("id")
        .eq("id", classId),
      "Outsider class read",
    );
    assert.equal(outsider.length, 0);
    assignment = await rpc("teacher", "create_assignment", {
      p_class: classId,
      p_title: "SYNTHETIC",
      p_kind: "writing",
      p_instructions: "Синтетикалық жауап жазыңыз.",
      p_rubric: "Technical QA only.",
      p_due: null,
      p_students: [identities.student.id],
    });
    assert.ok(
      (
        await clients.outsider.rpc("update_assignment_work", {
          p_assignment: assignment,
          p_student: identities.student.id,
          p_version: 0,
          p_status: "Submitted",
          p_text: "forged",
        })
      ).error,
    );
    for (const [role, version, status, text] of [
      ["student", 0, "In Progress", "draft"],
      ["student", 1, "Submitted", "first"],
      ["teacher", 2, "Under Review", "Reviewing"],
      ["teacher", 3, "Revision Requested", "Please revise"],
      ["student", 4, "Submitted", "revised"],
      [
        "teacher",
        5,
        "Reviewed",
        "Technical QA passed, not pedagogical approval",
      ],
    ]) {
      await rpc(role, "update_assignment_work", {
        p_assignment: assignment,
        p_student: identities.student.id,
        p_version: version,
        p_status: status,
        p_text: text,
      });
    }
    const history = await rpc("student", "read_assignment_history", {
      p_assignment: assignment,
      p_student: identities.student.id,
    });
    assert.equal(history.length, 7);
    assert.equal(history[2].response, "first");
    assert.equal(history[5].response, "revised");
    assert.ok(
      (
        await clients.student.rpc("update_assignment_work", {
          p_assignment: assignment,
          p_student: identities.student.id,
          p_version: 1,
          p_status: "Submitted",
          p_text: "stale",
        })
      ).error,
    );
    value(
      await clients.teacher
        .from("school_classes")
        .update({ archived: true })
        .eq("id", classId),
      "Archive own synthetic class",
    );
    assert.ok(
      (
        await clients.student.rpc("update_assignment_work", {
          p_assignment: assignment,
          p_student: identities.student.id,
          p_version: 6,
          p_status: "In Progress",
          p_text: "after archive",
        })
      ).error,
    );
  }));
test("Independent server review and publication workflow", async () =>
  check("Editorial isolation and no self-approval", async () => {
    material = await rpc("teacher", "save_editorial_material", {
      p_id: null,
      p_revision: 0,
      p_draft: draft,
    });
    await rpc("teacher", "transition_editorial_material", {
      p_id: material,
      p_revision: 1,
      p_action: "submit",
      p_note: "SYNTHETIC QA ONLY",
      p_checks: {},
    });
    const checks = Object.fromEntries(
      ["objectives", "language", "age", "answers", "permissions", "audio"].map(
        (x) => [x, true],
      ),
    );
    assert.ok(
      (
        await clients.teacher.rpc("transition_editorial_material", {
          p_id: material,
          p_revision: 1,
          p_action: "approve",
          p_note: "self",
          p_checks: checks,
        })
      ).error,
    );
    await rpc("methodist", "transition_editorial_material", {
      p_id: material,
      p_revision: 1,
      p_action: "approve",
      p_note: "SYNTHETIC protocol test; not human endorsement",
      p_checks: checks,
    });
    await rpc("administrator", "transition_editorial_material", {
      p_id: material,
      p_revision: 1,
      p_action: "publish",
      p_note: "SYNTHETIC QA ONLY",
      p_checks: {},
    });
    const hidden = await rpc("outsider", "read_editorial_materials");
    assert.equal(hidden.materials.length, 0);
    assert.ok(
      (await clients.student.rpc("claim_curriculum_job")).error,
      "Service job RPC client access denied",
    );
  }));
test(
  "Private WebSocket Live invalidation, two learners, reconnect, duplicate answers",
  { timeout: 90000 },
  async () =>
    check("Real private Realtime and Live", async () => {
      room = await rpc("teacher", "create_live_room", { p_draft: draft });
      let state = await rpc("teacher", "read_live_room", { p_room: room });
      for (const role of ["student", "student2"])
        assert.equal(
          await rpc(role, "join_live_room", { p_code: state.code }),
          room,
        );
      assert.equal(
        (await rpc("student2", "school_dashboard")).classes.length,
        0,
        "Live join grants no class membership",
      );
      assert.ok(
        (await clients.outsider.rpc("read_live_room", { p_room: room })).error,
      );
      const {
        data: { session },
      } = await clients.student.auth.getSession();
      await clients.student.realtime.setAuth(session.access_token);
      let count = 0;
      async function subscribe() {
        const ch = clients.student
          .channel("room:" + room, { config: { private: true } })
          .on("broadcast", { event: "invalidate" }, () => count++);
        await new Promise((resolve, reject) => {
          const timer = setTimeout(
            () => reject(Error("Private WebSocket subscribe timeout")),
            15000,
          );
          ch.subscribe((status) => {
            if (status === "SUBSCRIBED") {
              clearTimeout(timer);
              resolve();
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
              clearTimeout(timer);
              reject(Error("Private WebSocket authorization failed"));
            }
          });
        });
        return ch;
      }
      let channel = await subscribe();
      await rpc("teacher", "control_live_room", {
        p_room: room,
        p_state: "Active",
        p_stage: 0,
        p_revision: state.revision,
      });
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          clearInterval(poll);
          reject(Error("No actual WebSocket invalidation received"));
        }, 15000);
        const poll = setInterval(() => {
          if (count) {
            clearInterval(poll);
            clearTimeout(timer);
            resolve();
          }
        }, 50);
      });
      for (const role of ["student", "student2"])
        await rpc(role, "submit_live_answer", {
          p_room: room,
          p_stage: 0,
          p_response: "Қазақстан",
        });
      await rpc("student", "submit_live_answer", {
        p_room: room,
        p_stage: 0,
        p_response: "duplicate",
      });
      state = await rpc("teacher", "read_live_room", { p_room: room });
      assert.equal(state.participants, 2);
      assert.equal(state.report[0].responses, 2);
      const studentState = await rpc("student", "read_live_room", {
        p_room: room,
      });
      assert.equal(studentState.roster, null);
      assert.equal(studentState.code, null);
      await clients.student.removeChannel(channel);
      channel = await subscribe();
      state = await rpc("teacher", "read_live_room", { p_room: room });
      await rpc("teacher", "control_live_room", {
        p_room: room,
        p_state: "Finished",
        p_stage: 0,
        p_revision: state.revision,
      });
      await clients.student.removeChannel(channel);
      assert.ok(
        (
          await clients.student2.rpc("submit_live_answer", {
            p_room: room,
            p_stage: 0,
            p_response: "late",
          })
        ).error,
      );
    }),
);
test("Edge auth, CORS and Storage deny-by-default", async () =>
  check("Edge and Storage denial", async () => {
    for (const slug of [
      "generate-lesson",
      "curriculum-lesson",
      "delete-account",
    ]) {
      const r = await fetch(`${url}/functions/v1/${slug}`, {
        method: "OPTIONS",
        headers: { Origin: origin, "Access-Control-Request-Method": "POST" },
      });
      assert.ok(r.ok, `${slug} real preflight must succeed`);
      assert.equal(r.headers.get("access-control-allow-origin"), origin);
      const denied = await fetch(`${url}/functions/v1/${slug}`, {
        method: "POST",
        headers: {
          Origin: "https://unapproved.invalid",
          apikey: key,
          "Content-Type": "application/json",
        },
        body: "{}",
      });
      assert.ok(
        [401, 403].includes(denied.status),
        "Unapproved/unauthenticated request rejected",
      );
    }
    const buckets = value(
      await clients.student.storage.listBuckets(),
      "Student Storage bucket listing",
    );
    assert.equal(buckets.length, 0);
    const createdBucket = await clients.student.storage.createBucket(
      "forbidden-" + run,
      { public: true },
    );
    assert.ok(createdBucket.error, "Student cannot create public bucket");
  }));
test("Actual self-account Edge deletion and cascade", async () =>
  check("Self deletion", async () => {
    await rpc("outsider", "sync_learner_snapshot", {
      p_expected: 0,
      p_payload: { synthetic: true },
    });
    const {
      data: { session },
    } = await clients.outsider.auth.getSession();
    const r = await fetch(`${url}/functions/v1/delete-account`, {
      method: "POST",
      headers: {
        Origin: origin,
        apikey: key,
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    assert.equal(r.status, 200, "Actual authenticated Edge self-delete");
    assert.equal((await r.json()).deleted, true);
    created.splice(created.indexOf(identities.outsider.id), 1);
    assert.ok(
      (await clients.outsider.auth.getUser()).error,
      "Deleted session cannot authenticate",
    );
    const remains = value(
      await admin
        .from("learner_snapshots")
        .select("user_id")
        .eq("user_id", identities.outsider.id),
      "Snapshot cascade check",
    );
    assert.equal(remains.length, 0);
  }));
