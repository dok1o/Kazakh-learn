# Actual staging deployment / correction

Separate test deployment523dd22f5463e7065fd818c02d36c1910383405b is READY/STAGED: https://til-staging-synthetic-cvptvzbpr-path2-uni1.vercel.app . Still **not cloud accepted**. Static export requires tracked framework:null with outputDirectory:out; nextjs preset plus out failed NEXT_NO_ROUTES_MANIFEST on real Vercel. Create deployments with explicit target staging (preview environment): first omitted target selected production in the new isolated test project and was canceled before alias assignment. Existing production/main/Pages unchanged. See OWNER_SETUP/current evidence for resource IDs,13migrations and blocked real-network acceptance. Do not infer production permission from READY or readiness:check.

---

# Release closure / test deployment — 2026-10-20

Current authoritative setup: `OWNER_SETUP.md`. No cloud project/deployment/push has been performed. Apply migrations through0011, not only the historical list below; config.toml and guarded synthetic seed.sql are present. After connector authorization the agent obtains accessible parameters and creates isolated free test resources; owner need not pre-create them. No production/main/Pages or paid action is authorized. Cloud success remains unverified.

Personal sync now requires explicit per-session consent and uses CAS revision/conflict handling. No public Storage bucket/browser upload feature is claimed. Local root and Pages-prefix builds/static checks pass; Vercel Preview must still be tested. Historical manual CLI examples below are reference, not an instruction to bypass connector authorization.

---

## Release configuration checkpoint — 2026-10-20

`vercel.json` now explicitly installs with `npm ci`, builds with `npm run build`, and serves static `out/`; security headers permit only same-origin camera/microphone and deny geolocation. Root directory is this repository root. Keep `BASE_PATH` and `NEXT_PUBLIC_BASE_PATH` unset for Vercel; the independent Pages workflow still sets `/Kazakh-learn`. This is locally prepared configuration, **not a deployment**. No connector authorization, remote project, push or cloud migration has occurred. The local gate remains closed; synthetic test cloud is distinct from public production approval.

> Актуализация продолжения: см. [QUICK_SETUP.md](QUICK_SETUP.md). Миграции 002/003 добавляют private Realtime и задания; AI переменные теперь KAZAKH_AI_*. Старые результаты приёмки не доказывают работу новых функций на облаке.

# Setup and deployment

## Local review (no services)

Node 22.22+ recommended (updated validation tooling uses Vite 8 / Vitest 5).

```sh
npm ci
npm test
npm run build
npm run preview
```

The frontend works without environment variables. Account/live features explicitly say cloud is unconfigured. Do not enter production pupil data during review.

## Supabase staging

1. Create a separate test project with an appropriate hosting/legal assessment. Do not reuse a school production database for experiments.
2. Back up an existing database first. For a new project, apply migrations in timestamp order using Supabase CLI (`supabase link`, inspect `supabase db diff`, then owner-approved `supabase db push`). The baseline migration contains the existing `schema.sql`; the second migration is additive. On a database where the old schema was applied manually, inspect migration history and baseline it using `supabase migration repair` before pushing; do not blindly run duplicate migrations.
3. Apply **all** timestamped migrations through the latest file in `supabase/migrations/`; do not stop at migration001. `schema.sql` alone is not the complete application schema. Prefer a scratch reset and ordered migration history; do not combine an ad-hoc SQL bootstrap with CLI migration replay.
4. Enable email auth and email confirmation; configure a real SMTP sender and recovery templates. Enable Google in Authentication → Providers with your own Google Cloud OAuth credentials. Set Google's authorized callback to the Supabase Auth callback shown in the dashboard.
5. For the separate synthetic test project, set Site URL to the approved test Preview URL and allow only its exact redirect plus explicitly approved local URLs. Do not replace any production project settings. The existing Pages production URL is `https://dok1o.github.io/Kazakh-learn/`; configure it only in its separately authorized environment. Avoid broad wildcard production redirects. OAuth and password-reset handling return to the root static page; no server callback route is necessary.
6. Copy `.env.example` to `.env.local`. Supply **only** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable/anon client key). Never supply a service role key to frontend variables. Rebuild; these public values are baked into the static export.
7. Verify RLS is enabled and inspect grants/policies in the dashboard. Migrations expose room actions through authenticated RPCs; private answer keys and raw room tables have no direct client policies.
8. Create test accounts through real signup. Verify a test teacher manually, then assign a role **only using trusted operator SQL**. Select the actual Auth user ID in the dashboard; do not accept a client-provided role:

   ```sql
   -- Replace the value only in the trusted operator SQL editor.
   insert into public.platform_roles(user_id, role)
   select id, 'teacher' from auth.users where email = 'your-verified-test-teacher@example.com'
   on conflict do nothing;
   ```

   There is intentionally no public self-promotion UI. A student/guest cannot make itself a teacher through Settings.
9. Test guest migration in Account: check cloud history → transfer only if no snapshot exists. Restoring an existing snapshot explicitly replaces local history after a local backup. This release does **not** continuously sync every answer across devices.

## AI and account deletion (server only)

Review the Edge source and provider data-processing terms before deployment. The AI implementation uses a replaceable OpenAI-compatible chat-completions adapter; the endpoint/model are operator configuration, never taken from source documents.

Set secrets **in the Supabase server secret manager**, not frontend `.env`:

- `ALLOWED_ORIGINS=https://dok1o.github.io` (comma-separated approved origins; origin has no path).
- `KAZAKH_AI_BASE_URL`: full approved HTTPS generation endpoint.
- `KAZAKH_AI_MODEL`: own model identifier.
- `KAZAKH_AI_API_KEY`: server-only provider credential.
- `KAZAKH_AI_PROVIDER`: explicitly openai-compatible or rest.

Supabase provides its own server `SUPABASE_URL`, anon key and service role key to Edge Functions. Never paste credentials in chat, commit them, or give them a `NEXT_PUBLIC_` prefix.

After owner review, deploy `generate-lesson` and `delete-account` with Supabase CLI. Keep JWT verification enabled; do **not** use `--no-verify-jwt`. Functions also validate the session with `auth.getUser`. Use an isolated staging project first.

```sh
# Run locally without publishing:
npm exec --yes --package=deno -- deno check --config supabase/functions/deno.json \
  supabase/functions/generate-lesson/index.ts supabase/functions/delete-account/index.ts
# Deployment commands are owner operations, NOT run automatically by this repository.
```

Generation: verified teacher only, max 20 reservations/day/user, source bound 30,000 characters, stream body bound, basic contact-information rejection, provider timeout/output bound, shared schema validation, draft-only output. Successful/failed requests record metadata, not documents or prompts. TXT upload is supported locally; PDF/DOCX/OCR are not. A provider that lacks JSON response support needs a new adapter implementation.

## Live-room staging test

1. Teacher signs in, creates/reviews a local lesson and opens a cloud room from Studio.
2. Second browser/device signs in as a different learner and enters the code or scans the actual QR.
3. Board shows only participant count and aggregate results. Start, pause, switch blocks, finish.
4. Confirm a learner cannot answer while paused, cannot read accepted answers and cannot control the room. Submit the same response twice: count must remain one.
5. Refresh both clients, interrupt network, reconnect, and verify stage recovery. Current client uses private Realtime invalidations plus authoritative RPC reads, with a 30-second disconnected fallback. Real WebSocket acceptance is still pending.
6. A third teacher must not access or control the room. Codes expire after four hours; code guesses are limited server-side.
7. Verify numeric aggregate CSV; no public individual error list or rankings.

## GitHub Pages — manual owner approval

The current live URL remains `https://dok1o.github.io/Kazakh-learn/`. This branch has **not** been deployed.

- Validation workflow builds/tests on pushes and PRs but cannot publish.
- Deploy workflow is now manual-only, main-only, with an explicit approval checkbox. After review/merge by the owner, run **Deploy to GitHub Pages** on main and confirm approval.
- Set repository Actions **variables** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` only when staging has passed. Empty values keep local mode. Server secrets do not belong in this workflow.
- Keep Pages Source set to GitHub Actions; do not configure Jekyll or deploy source files from a branch.
- Workflow computes `BASE_PATH`; `.nojekyll` preserves assets. `next.config.ts` retains static export and no server routes.
- Rollback: manually redeploy an owner-approved prior main revision/artifact. Keep backups before applying database changes; never assume a frontend rollback reverses a migration.
