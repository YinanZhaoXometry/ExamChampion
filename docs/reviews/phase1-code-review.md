# Phase-1 Integration Code Review — math-champion (main @ 6f445e6)

- Date: 2026-11-23
- Scope: full `src/` tree as landed by the 8 merged epic lanes (auth, goals,
  book, agent, practice, print, bank, settings) + `src/lib/*`, `src/db`,
  `src/app/**`, reviewed against the Architecture Spine (AD-1..12),
  AGENTS.md conventions, and cross-cutting security defects.
- Method: full read of every feature/action/query/schema file, both Route
  Handlers, both markdown components, all route pages, plus mechanical greps
  (attempts update/delete, `db.insert(questions)` call sites, feature→feature
  import graph, `dangerouslySetInnerHTML`/rehype-raw, `"use client"` ×
  `@/env|@/db`, `process.env` outside `src/env.ts`, migration FK actions).

## Verdict

**APPROVE WITH FOLLOW-UPS.** The spine holds where it matters: no
critical/high correctness or security violation of AD-1/3/4/5/7/8/9/11/12 was
found. One HIGH (presign size cap is advisory only — an AD-6 prevention clause
is not actually enforced), a handful of medium defense-in-depth / spine-letter
deviations, and low-severity polish items. Nothing blocks Phase-2 work; the
HIGH and M1/M2 should be ticketed on the board.

## Verified clean (evidence, not just absence)

- **AD-1** Exactly two Route Handlers exist (`src/app/api/agent/chat/route.ts`,
  `src/app/api/uploads/presign/route.ts`); both self-check
  `auth.api.getSession()` before any work. Every mutation lives in a
  `"use server"` file. No third business API.
- **AD-4** proxy.ts only does `getSessionCookie()` existence check with an
  allow-list of prefixes; real role gates: `/admin` layout
  (`src/app/(admin)/admin/layout.tsx:16-38`) re-reads session and checks
  `role === "admin"`; `addTag`/`removeQuestion` re-check role inside the
  action; `listAdminQuestions` re-checks via `getUserRole` (userId predicate).
- **AD-5** All model calls go through `src/lib/ai` (models via env only).
  Extraction (`features/agent/extraction.ts`) and variant generation
  (`features/practice/generation.ts`) both do structured output + a second
  self-check call; self-check failure throws `[ai]`-prefixed errors and writes
  nothing. Extraction payload stays transient (confirmed: `extract.ts` never
  touches db; the only DB write path is `confirmExtraction` →
  `book.importManual`). Reco rerank (`features/goals/reco.ts`) filters unknown
  LLM ids against the candidate set (planSnapshot) and falls back to rule
  order.
- **AD-8** Grep confirms **zero** update/delete on `attempts`
  (`questionMastery` upserts inside the same transaction as the attempt insert
  are the sanctioned materialization). `recordAttempt` is the sole grading
  mutation; `print.markResult` calls it (source: "paper") rather than
  duplicating logic. `computeNextMastery`/`recomputeMasteryFromAttempts` are
  the single state machine, unit-tested in `mastery.test.ts`.
- **AD-9** Single `db.insert(questions)` call site in the entire tree:
  `bank/actions/create-question.ts:66`. `origin` (admin→official else
  community), `uploaderId`, `status` are all server-stamped and absent from
  the input schema. Soft delete only (`removeQuestion` sets
  status='removed'). All migration FKs to `questions` are
  `ON DELETE restrict` (verified in 0000/0001 SQL). `votes` has
  unique(user_id, question_id) + value check.
- **AD-11** Feature import graph is acyclic:
  auth ← bank ← {book, practice, print, goals, agent}; settings ← {book,
  print, practice, goals}; practice ← {book, print, goals}; book ← {agent,
  goals via index}. Cross-feature data composition happens in route shells
  (`/bank` combines bank+book+auth+print via render slots — features never
  import each other sideways). Every `queries.ts` function takes `userId` and
  filters by it; the two sanctioned non-user-scoped reads are documented
  explicit public reads (public bank list, vote aggregates). No IDOR found in
  any query/action: book items join `books.userId`, agent threads join
  `books.userId`, print sessions carry `printSessions.userId`, goals/settings
  filter by `userId`, admin reads re-check role.
- **AD-12** Home page reads only the materialized snapshot; LLM rerun happens
  in `after()`; no-grade → no recommendations; LLM failure → rule order with
  basis='rule'; impression/click events recorded.
- **AD-7** Single renderer `QuestionMarkdown` (remark-gfm + remark-math +
  rehype-katex, **no rehype-raw** — raw HTML is escaped). Mermaid via custom
  code-block renderer with `securityLevel: "strict"`, lazy-loaded via
  `next/dynamic`; katex css global import. Used by question cards, print
  sheets, chat, extraction preview — no second renderer.
- **AD-2** No `process.env` outside `src/env.ts`; no `NEXT_PUBLIC_*`; no
  `"use client"` file imports `@/env` or `@/db` (verified per-file).
- **AD-10** UI strings are consistently 繁體中文 across all pages and
  components (one exception: L5 below).
- Conventions: server actions verb-first, `{ok, error}` discriminated unions
  almost everywhere, revalidate paths imported from `revalidateKeys` constants
  (no hand-written path strings at call sites), structured `[ai]/[storage]/
  [bank]/[book]/[print]/[agent]/[reco]` log prefixes, drizzle-kit migrations
  only, tests present for the two Deferred-mandated cores (mastery + AI
  adapters' pure pipelines).

## Findings

### HIGH

**H1 — Presigned PUT size cap is not enforced by R2; 8MB whitelist is
advisory only (AD-6 "Prevents: 直传绕过服务端配额")**
- File: `src/lib/storage/index.ts:50-60` (`presignPut`), with
  `src/app/api/uploads/presign/route.ts:60` (`assertUploadable`).
- What: `assertUploadable` checks the client-*claimed* `sizeBytes`, but the
  `PutObjectCommand` only pins `ContentType` into the signature. For presigned
  PUT, S3/R2 enforce a size only if `ContentLength` is part of the signed
  command — here it is not, so any authenticated client can PUT an object of
  arbitrary size (up to R2's own cap) into `u/<its-own-userId>/`. This is
  exactly the quota-bypass failure mode AD-6 lists under "Prevents".
- Impact: authenticated storage-cost/abuse vector on the free-tier bucket;
  giant objects become publicly readable via the custom domain.
- Minimal fix: include `ContentLength: sizeBytes` in the `PutObjectCommand`
  (the presigner then signs it and R2 rejects mismatched PUTs), or switch to
  a POST-policy presign with a `content-length-range` condition.

### MEDIUM

**M1 — `generateAndStoreVariant` exported from a `"use server"` file without
its own session gate; trusts its `userId` parameter**
- File: `src/features/practice/actions/create-variant.ts:33-41`.
- What: every other exported Server Action in the repo re-derives identity
  from `auth.api.getSession()` and validates input with zod. This one accepts
  `(userId, questionId, strategy)` from the caller. It is exported from a
  `"use server"` module, so it is a registered Server Action endpoint; only
  `createVariant`/`generateForQuestion` are client-referenced (their IDs ship
  in the client bundle) while this one's ID does not — but if that ID leaks
  (future client import, bundle change, error surface), an unauthenticated
  caller can (a) trigger LLM generation billed to the shared key for any
  public question and spam the shared `question_variants` pool, and (b) pass
  a victim's `userId` so a variant is derived from the victim's *private*
  question and inserted into the shared pool (read-back remains
  visibility-gated, so the leak is limited to pool pollution).
- Violates: AD-1/AD-4 spirit — entry-point session gating is the repo's own
  uniform invariant; spine consistency convention ("入参出参为可序列化类型"
  plus server-derived identity).
- Minimal fix: stop exporting it from the `"use server"` file (move the
  helper to a plain module and have the two gated actions call it), or make
  it sessionless-in-param-free (read session inside) — one-line moves.

**M2 — Threshold-change recompute is not in the same transaction as the
settings write (AD-8 letter), and the compensation claim is only half-true**
- File: `src/app/(user)/settings/actions.ts:20-23` (route-layer two-step);
  `src/features/settings/actions.ts:51-59` (settings upsert).
- What: AD-8 requires "阈值变更（settings）在同一事务内调用
  `practice.recomputeMastery(userId)`". The wiring landed at the route layer
  (correct AD-11 choice — settings→practice would cycle since practice reads
  settings), but as two separate transactions. If `recomputeMastery` fails
  after `saveSettings` commits, mastery stays computed under the old
  threshold; the comment's claim "失敗下次任意作答即修復" is only true for
  *lowering* the bar: an already-mastered state under a lower threshold is
  never undone by subsequent 'G' attempts (`computeNextMastery` keeps
  `wasMastered`), so it persists until a wrong answer or another settings
  save.
- Impact: bounded staleness window, silent (return value of recompute is
  ignored).
- Minimal fix: pass the new threshold into a tx-parameterized
  `recomputeMasteryInTx(tx, userId, threshold)` and call both inside one
  `db.transaction` in the route action; check the result and at minimum
  surface an error when recompute fails.

**M3 — SVG accepted for upload; stored-XSS surface on the R2 public custom
domain with no sanitization/disposition guidance**
- Files: `src/lib/storage/index.ts:13-19` (whitelist includes
  `image/svg+xml`), `src/app/api/uploads/presign/route.ts:23-29`.
- What: AD-6/FR-12 legitimately need SVG assets, but uploaded SVG is served
  from `R2_PUBLIC_BASE_URL` and, unlike `<img>` embedding, navigating to the
  URL executes embedded scripts in the file-host origin. Nothing in the repo
  enforces `Content-Disposition: attachment` or a CSP on that domain (may be
  bucket config, which is outside the code — that's the point: the code side
  should not assume it).
- Minimal fix: prefer enforcing `Content-Disposition: attachment` (or
  `Content-Security-Policy: default-src 'none'`) at the bucket/domain level
  and record it as a deployment prerequisite; or sanitize SVG at upload
  (server-side read-back) before keys are persisted into Markdown.

**M4 — Agent chat accepts arbitrary R2 object keys; no caller-prefix or
shape validation**
- File: `src/app/api/agent/chat/route.ts:27` (`imageKeys: z.array(z.string().min(1)).max(8)`),
  consumed at lines 130-139 via `publicUrl(key)` into the vision model.
- What: any logged-in user can attach *any* object key in the bucket (e.g.
  `u/<other-user>/<uuid>.png`) to a prompt; the server happily hands the URL
  to the vision model. Practical risk is low — keys embed the victim's userId
  + a random UUID, and the bucket is public-read by design (AD-6) so a URL
  holder already has read access — but there is also no shape check at all,
  so junk keys / wrong-prefix keys produce confusing model fetch failures and
  keep the door conceptually open.
- Minimal fix: validate `imageKeys` against
  `^u/<session.user.id>/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif|svg)$` in the
  chat handler (and drop nonexistent files with a 4xx).

### LOW

**L1 — Cross-feature schema imports bypass the `index.ts` export surface
(AD-11 letter)**
- Files: `src/features/practice/schema.ts:12`, `src/features/book/schema.ts:10`,
  `src/features/print/schema.ts:12`, `src/features/goals/schema.ts:15`,
  `src/features/agent/schema.ts:3` all import `questions` from
  `@/features/bank/schema`; `src/features/agent/queries.ts:4` and
  `src/features/agent/schema.ts:3` import `books` from
  `@/features/book/schema`.
- What: spine says feature-间 only via `index.ts` exports; `auth` does it the
  sanctioned way (exports `user` through `src/features/auth/index.ts:6` for
  FK referencing), bank/book don't export their tables. DAG itself is intact.
- Fix: export `questions` (and `books`) from the owning features' `index.ts`
  and switch the six imports; or amend the spine to bless structural
  schema/FK cross-imports explicitly (it currently doesn't).

**L2 — Sequential per-item question fetches (N+1) in book and print detail
assembly**
- Files: `src/features/book/queries.ts:136-139` (`getBookQuestions` loops
  `await getQuestionForUser` per item), `src/features/print/queries.ts:150-152`
  (`getSessionDetail` same pattern).
- What: documented in-code as acceptable for v1 scale ("數十行"), but print
  sessions go up to 100 items (`PRINT_SESSION_MAX_QUESTIONS = 100`) — that's
  up to 100 sequential Neon round-trips per print-detail render. Not parallel,
  so latency multiplies.
- Fix (small): a `getQuestionsByIdsForUser` (public-or-uploader + active) in
  bank and one `Promise.all`/`inArray` assembly — mirrors the existing
  `getQuestionsByIds` shape.

**L3 — `recordAttempt` has no question-visibility/existence pre-check**
- File: `src/features/practice/actions/record-attempt.ts:64-95`.
- What: FK RESTRICT is the only gate. Contrast `addToBook`/`createSession`/
  `markResult`, which gate via `getQuestionForUser`. Consequences are minor
  (attempts are keyed to the caller's own userId, so no other user's data is
  read or mutated), but it does provide a yes/no existence oracle for
  private question ids and lets users append attempts against soft-removed
  questions. Consistency gap rather than an exploit.
- Fix: reuse `getQuestionForUser(userId, questionId)` before the transaction
  (or accept it as a documented non-goal — attempts are self-scoped).

**L4 — `getOrCreateDefaultBook` is an exported Server Action that throws a
raw error when unauthenticated**
- File: `src/features/book/actions.ts:247-264` (exported from a
  `"use server"` file; `throw new Error("getOrCreateDefaultBook 需要已登入會話")`).
- What: consistency convention says Server Actions return
  `{ ok: false, error }` and never leak raw exceptions to the client. As an
  exported action it is client-callable.
- Fix: keep it internal (unexported, called within the feature) or return a
  discriminated union.

**L5 — Root layout scaffold leftovers (AD-10)**
- File: `src/app/layout.tsx:15-24` — `metadata: "Create Next App" /
  "Generated by create next app"`, `<html lang="en">`.
- Fix: set the product title/description and `lang="zh-Hant"`.

**L6 — Dev showcase route shipped in the production tree**
- File: `src/app/(user)/dev/md/page.tsx` (`/dev/md`).
- What: session-gated and content-safe (it even demonstrates HTML escaping),
  but it is a non-product route reachable by any logged-in user.
- Fix: delete it or gate to admin before launch.

**L7 — Goal delete / recent-pin don't trigger recommendation recompute**
- Files: `src/features/goals/components.tsx:267,286` call
  `setRecent`/`deleteGoal` directly (no reco second action);
  `src/app/(user)/home/actions.ts:33-35` documents this as Deferred.
- What: AD-12 lists "目标变更后" as a recompute trigger; snapshot goes stale
  until the next attempt or goal save. Documented, deliberate, low impact.
- Fix: wrap both buttons' actions in a route-layer composite like
  `saveGoalAction`, or close the Deferred ticket consciously.

## Notes / non-findings

- `addToBook`/`createSession` run up to 100 parallel
  `getQuestionForUser` calls (bounded, parallel — acceptable).
- Chat history window (12) and the "current message = last" assumption are
  correct because the user message is appended before `getThread`.
- `saveSettingsAction`'s placement in `src/app/(user)/settings/actions.ts` is
  the *sanctioned* route-layer composition pattern (AD-11) — do not "fix" it
  by importing practice inside features/settings (would cycle).
- Migrations match schemas; no CASCADE on any `questions` FK; `book_items`
  → `books` CASCADE is sanctioned (book-owned reference rows).
- Tests present where the spine's Deferred section demands them:
  `mastery.test.ts`, `generation.test.ts`, `extraction.test.ts`,
  `vote.test.ts`, `reco.test.ts`.
