import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, it, expect } from "vitest";
const db = new PGlite();
const teacher = "11111111-1111-4111-8111-111111111111",
  student = "22222222-2222-4222-8222-222222222222";
const key = (n: number) => "til-v1-" + n.toString(16).padStart(64, "0");
async function asUser(id: string) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await db.exec("set role authenticated");
}
async function rpc(name: string, args: unknown[] = []) {
  const result = await db.query<{ result: unknown }>(
    `select public.${name}(${args.map((_, i) => "$" + (i + 1)).join(",")}) as result`,
    args,
  );
  return result.rows[0].result;
}
beforeAll(async () => {
  await db.exec(`create schema auth;create role authenticated;create role anon;create role service_role;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create table public.platform_roles(user_id uuid,role text);
 create function public.is_teacher() returns boolean language sql security definer set search_path='' as $$select exists(select 1 from public.platform_roles where user_id=auth.uid() and role='teacher')$$;
 grant usage on schema public,auth to authenticated;grant execute on function auth.uid() to authenticated;`);
  await db.query("insert into auth.users values($1),($2)", [teacher, student]);
  await db.query("insert into public.platform_roles values($1,'teacher')", [
    teacher,
  ]);
  await db.exec(
    readFileSync(
      "supabase/migrations/202610200004_curriculum_engine.sql",
      "utf8",
    ),
  );
}, 30000);
afterAll(() => db.close());
it("untrusted clients cannot publish, enqueue paid work, claim jobs or approve lessons", async () => {
  await asUser(student);
  await expect(
    db.query(
      "insert into public.curriculum_publications values('x','1','x','{}',now())",
    ),
  ).rejects.toThrow();
  await expect(
    rpc("enqueue_curriculum_job", [key(1), student, {}]),
  ).rejects.toThrow();
  await expect(rpc("claim_curriculum_job")).rejects.toThrow();
  await expect(
    rpc("review_curriculum_content", [key(1), true]),
  ).rejects.toThrow();
});
it("idempotent durable requests, service-only claim and at most two concurrent leases", async () => {
  await db.exec("reset role");
  await expect(
    rpc("enqueue_curriculum_job", [key(1), student, {}]),
  ).rejects.toThrow();
  for (let n = 1; n <= 3; n++)
    await rpc("enqueue_curriculum_job", [
      key(n),
      teacher,
      { topicId: "fixture-only" },
    ]);
  await rpc("enqueue_curriculum_job", [
    key(1),
    teacher,
    { topicId: "different-does-not-replace" },
  ]);
  expect(
    (await db.query("select * from public.curriculum_jobs")).rows,
  ).toHaveLength(3);
  const a = (await rpc("claim_curriculum_job")) as {
      key: string;
      lease: string;
    },
    b = await rpc("claim_curriculum_job");
  expect(a).toBeTruthy();
  expect(b).toBeTruthy();
  expect(await rpc("claim_curriculum_job")).toBeNull();
  expect(
    await rpc("finish_curriculum_job", [a.key, crypto.randomUUID(), {}, null]),
  ).toBe(false);
  expect(
    await rpc("finish_curriculum_job", [
      a.key,
      a.lease,
      { synthetic: "test only" },
      null,
    ]),
  ).toBe(true);
  expect(
    await rpc("finish_curriculum_job", [
      a.key,
      a.lease,
      { changed: true },
      null,
    ]),
  ).toBe(false);
});
it("pending draft cache is not visible to students; explicit teacher review controls reuse", async () => {
  await asUser(student);
  expect(
    (await db.query("select * from public.curriculum_content")).rows,
  ).toHaveLength(0);
  await asUser(teacher);
  const entries = await db.query<{ cache_key: string }>(
    "select * from public.curriculum_content",
  );
  expect(entries.rows).toHaveLength(1);
  await rpc("review_curriculum_content", [entries.rows[0].cache_key, true]);
  await asUser(student);
  expect(
    (await db.query("select * from public.curriculum_content")).rows,
  ).toHaveLength(1);
});
it("per-user budget bounds jobs and no AI JSON can mark itself reviewed", async () => {
  await db.exec("reset role");
  await rpc("enqueue_curriculum_job", [key(4), teacher, {}]);
  await rpc("enqueue_curriculum_job", [key(5), teacher, {}]);
  await expect(
    rpc("enqueue_curriculum_job", [key(6), teacher, {}]),
  ).rejects.toThrow(/budget/);
  await asUser(student);
  await expect(
    db.query(
      "update public.curriculum_content set review_status='human-approved'",
    ),
  ).rejects.toThrow();
});
it("expired leases are reclaimed once and terminal failures do not loop forever", async () => {
  await db.exec("reset role");
  await db.exec(
    "update public.curriculum_jobs set lease_until=now()-interval '1 second' where status='running'",
  );
  let j = (await rpc("claim_curriculum_job")) as { key: string; lease: string };
  expect(j).toBeTruthy();
  await rpc("finish_curriculum_job", [j.key, j.lease, null, "transient"]);
  // An exhausted lease is terminal even if worker disappeared after provider billing.
  await db.query(
    "update public.curriculum_jobs set status='running', attempts=2, lease_until=now()-interval '1 second' where cache_key=$1",
    [key(2)],
  );
  await rpc("claim_curriculum_job");
  expect(
    (
      await db.query<{ status: string }>(
        "select status from public.curriculum_jobs where cache_key=$1",
        [key(2)],
      )
    ).rows[0].status,
  ).toBe("failed");
});

it("published version rows are immutable even for the importing operator", async () => {
  await db.exec("reset role");
  await db.exec(
    "insert into public.curriculum_publications(id,version,book_id,payload) values('fixture-only','1','fixture','{}')",
  );
  await expect(
    db.exec(
      "update public.curriculum_publications set payload='{\"changed\":true}'",
    ),
  ).rejects.toThrow(/immutable/);
});
it("rolling daily attempt budget counts retries and backlog, not just new job creation", async () => {
  await db.exec("reset role");
  await db.query(
    "insert into public.curriculum_generation_attempts(cache_key) select $1 from generate_series(1,60)",
    [key(1)],
  );
  expect(await rpc("claim_curriculum_job")).toBeNull();
});
it("human approval is audited independently of generated lesson JSON", async () => {
  await asUser(teacher);
  expect(
    (await db.query("select * from public.curriculum_review_audit")).rows,
  ).toHaveLength(1);
  await asUser(student);
  expect(
    (await db.query("select * from public.curriculum_review_audit")).rows,
  ).toHaveLength(0);
});
