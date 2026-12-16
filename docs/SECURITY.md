# Hosted ACL correction — integration increment

Migration202610200012_explicit_rpc_grants.sql closes hosted Supabase default-ACL exposure discovered on the isolated empty test project. PUBLIC revocation alone did not revoke explicit anon/authenticated grants. All existing TIL function signatures are narrowed to explicit intended roles; service job claim/enqueue/finish and internal base RPCs are not client-callable.27embedded SQL tests now model hosted default grants; hosted ACL readback/rollback-only denial probes pass. No destructive changes or RLS weakening. Real multiuser JWT/PostgREST and private WebSocket acceptance remains blocked by execution-network access. See current evidence report; production was not touched.

---

# Current release closure — 2026-10-20

This section supersedes historical statements below. Personal snapshot sync is now explicitly opt-in per sign-in session, serialized and revision/CAS-protected (`202610200011_snapshot_sync.sql`). Conflict stops writes; account changes invalidate pending responses and disable consent. Manual restore disables sync. Browser storage read failures preserve original data; write failures show a localized recovery warning. Classroom work/grades are separate from untrusted personal snapshots. No managed-cloud or multi-device success is claimed.

Local isolation evidence:26embedded PostgreSQL security/workflow tests; auth identity-switch and CAS transport mocks. Authenticated managed RLS/PostgREST, private Realtime, Storage deny-by-default, SMTP/OAuth and deletion still require the isolated synthetic test cloud. No browser Storage upload path/public bucket is added. Source/export/history pattern scan found only deliberately synthetic public-config fixtures, not actual credentials; this is not an exhaustive secret audit. No production/minor-data authorization.

See `OWNER_SETUP.md` and `evidence/LOCAL_READINESS_TESTS.md` for current deployment boundaries and actual checks. Older implementation notes below are historical, not current absence-of-sync claims.

---

# Security and privacy — pre-production checklist

**Not approved for real pupil data.** An operator legal/security review and staging acceptance remain mandatory. This document is an engineering boundary, not legal advice or certification of compliance with Kazakhstan law.

## Implemented boundaries

- Public static frontend contains only optional public Supabase connection values. No AI key or service-role key is imported into frontend code.
- Auth role grants live in a server-controlled `platform_roles` table. Clients can read only their own roles and cannot write them. Selecting Education/Studio is navigation, not permission elevation.
- RLS on profiles, histories, snapshots, teacher lesson versions and class ownership. New raw live tables have no direct learner/teacher client policies; access uses restricted RPC projections.
- SECURITY DEFINER functions use fixed empty search paths and schema-qualified tables, revoke PUBLIC execution, require authenticated identity and check ownership/membership. Teacher controls require a current verified role.
- Private stored lesson keys never appear in student room projections. Correctness is evaluated on the server; a forged `correct:true` client payload has no supported write path.
- Answer primary key prevents duplicate counting. Teacher revision checks and row locks reject stale controls and late answers.
- Random 8-hex-digit room code, four-hour expiry, per-user guessing bound. This does not replace IP-level rate limits, CAPTCHA or school-scoped invitations for a public deployment.
- Generation uses authenticated identity, server teacher check and serialized per-user daily quota. Uploaded source is untrusted prompt data, has no tools, cannot set endpoint/credentials, and cannot bypass schema validation or auto-publish.
- TXT size/extension and JSON schema bounds; rendered text uses React escaping, not raw HTML. No PDF/DOCX/OCR or server document store is claimed.
- Generated prompts/documents are not stored in generation logs. Basic contact-information rejection is conservative, **not a complete personal-data detector**.
- Delete-account Edge Function checks the user's real session, then deletes only that auth user with cascades. It must be deployed/tested before advertising cloud deletion as available.
- Local histories can be reset. Original v1 backup remains deliberately retained during normal migration/reset. A separate explicit device-erasure action removes all TIL-prefixed learning/legacy/draft/session keys after confirmation.

## Known limitations / required hardening

1. Complete a legal assessment of Kazakhstan personal-data localisation, minors, parental/school consent, retention, exports and external AI processing. Do not assume a default hosted Supabase region satisfies these requirements.
2. Configure an operator privacy policy/contact, terms, consent and breach process before enrolling schools. Current footer explains implementation behaviour, not a complete operator legal agreement.
3. Use a dedicated staging project with test identities, audit grants/policies and perform independent penetration testing. Embedded PostgreSQL tests simulate Supabase JWT identity and cannot certify deployed Auth/PostgREST behaviour.
4. Enable Auth abuse controls, secure SMTP, limited redirect URLs, CAPTCHA/rate limiting as appropriate. Add network/IP quotas and school-scoped invitations before public room access. Current per-user quota is not protection against account farms.
5. Add cloud retention/deletion jobs for expired room codes, responses, generation logs and identity backups. Existing data retention is not automatically scheduled.
6. Automatic sync/conflict resolution is not implemented; initial snapshots are not authoritative school results and cannot be used for school grades. Local data is user-editable.
7. Same-origin XSS can access browser-stored auth sessions/local learning history; avoid third-party scripts, enforce deployment-appropriate CSP/headers and dependency review. GitHub Pages offers limited HTTP header control.
8. Keep native recording/upload disabled until privacy/storage/consent rules exist. No student microphone recording is collected here.
9. Rich document ingestion requires MIME/content validation, sandboxed extraction, malware scanning, private bucket policies and signed URLs. Renaming an executable to TXT must never cause execution; the present TXT path only reads plain text locally.
10. Distinguish learning reset from full device erasure. The learning reset preserves unrelated teacher drafts; explicit device erasure deletes all TIL keys but does not delete the cloud account or browser Supabase session. Account deletion is a separate authenticated server action.
11. Review local-draft version retention/quota. Saved versions currently remain on the device and are not automatically pruned.

## Verification performed

Database tests execute the actual baseline/upgrade SQL in embedded PostgreSQL and impersonate authenticated users via a test-only `auth.uid()` implementation. Tests cover self-promotion denial, unrelated teacher room/class isolation, duplicate answers, hidden keys, closed rooms, snapshot isolation, join limits and AI quota. This is not multi-device or production-Supabase certification.

Dependency audit was run after updating validation tooling and overriding PostCSS to a patched compatible version. Always rerun `npm audit` and the full build/test suite after dependency changes; a clean dependency audit does not certify application security.
