// Destructive TEST-PROJECT integration: creates and finishes one room.
// Never use real school accounts. No secrets or response payloads are logged.
import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";
const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "TIL_TEST_TEACHER_EMAIL",
  "TIL_TEST_TEACHER_PASSWORD",
  "TIL_TEST_STUDENT_EMAIL",
  "TIL_TEST_STUDENT_PASSWORD",
  "TIL_TEST_OUTSIDER_EMAIL",
  "TIL_TEST_OUTSIDER_PASSWORD",
];
if (required.some((k) => !process.env[k])) {
  console.error(
    "Cloud test NOT RUN: configure test-project variables in a private env file. See docs/TESTING.md.",
  );
  process.exit(2);
}
const client = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
const teacher = client(),
  student = client(),
  outsider = client();
for (const [c, prefix] of [
  [teacher, "TEACHER"],
  [student, "STUDENT"],
  [outsider, "OUTSIDER"],
]) {
  const { error } = await c.auth.signInWithPassword({
    email: process.env[`TIL_TEST_${prefix}_EMAIL`],
    password: process.env[`TIL_TEST_${prefix}_PASSWORD`],
  });
  if (error) throw Error(`Test ${prefix} sign-in failed`);
}
const draft = {
  version: 1,
  id: crypto.randomUUID(),
  revision: 1,
  status: "reviewed",
  title: "TEST ONLY — room contract",
  grade: 11,
  objectives: "Test isolated server response handling",
  blocks: [
    {
      id: crypto.randomUUID(),
      kind: "writing",
      title: "Test response",
      text: "Write Қала",
      accepted: ["Қала"],
      explanation: "Test-only exact-answer criterion",
      minutes: 1,
    },
  ],
};
const { data: room, error: creation } = await teacher.rpc("create_live_room", {
  p_draft: draft,
});
assert.equal(creation, null);
const read = async (c) => {
  const result = await c.rpc("read_live_room", { p_room: room });
  assert.equal(result.error, null);
  return result.data;
};
const host = await read(teacher);
assert.equal(host.state, "Lobby");
assert.notEqual(
  (await outsider.rpc("read_live_room", { p_room: room })).error,
  null,
);
assert.equal(
  (await student.rpc("join_live_room", { p_code: host.code })).data,
  room,
);
assert.equal(
  (
    await student.rpc("submit_live_answer", {
      p_room: room,
      p_stage: 0,
      p_response: "Кала",
    })
  ).error !== null,
  true,
);
assert.equal(
  (
    await teacher.rpc("control_live_room", {
      p_room: room,
      p_state: "Active",
      p_stage: 0,
      p_revision: 0,
    })
  ).error,
  null,
);
const pupil = await read(student);
assert.equal(pupil.task.accepted, undefined);
assert.equal(pupil.report, null);
for (const answer of ["Кала", "Қала"])
  assert.equal(
    (
      await student.rpc("submit_live_answer", {
        p_room: room,
        p_stage: 0,
        p_response: answer,
      })
    ).error,
    null,
  );
assert.equal((await read(teacher)).report[0].responses, 1);
assert.equal((await read(teacher)).report[0].correct, 0);
assert.equal(
  (
    await teacher.rpc("control_live_room", {
      p_room: room,
      p_state: "Finished",
      p_stage: 0,
      p_revision: 1,
    })
  ).error,
  null,
);
for (const c of [teacher, student, outsider]) await c.auth.signOut();
console.log(
  "Cloud three-client room contract passed (not a physical-device or load test).",
);
