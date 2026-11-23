# Adversarial Consistency Review — Architecture Spine (Math Champion)

- **Lens:** architecture-spine adversarial consistency — construct pairs of hypothetical one-level-down units (features/stories) that each obey every AD and convention to the letter, yet still build incompatibly.
- **Date:** 2026-11-23
- **Subject:** `architecture-math-champion.md` (spine, draft 2026-11-23) · context: `../prd-math-champion/prd-math-champion.md`
- **Verdict:** **CONDITIONAL PASS.** The three big locks (single question registry AD-9, single mutation path AD-8, single renderer AD-7) are the right locks. But AD-8 and AD-3×AD-9 under-specify *where state lives* and *who writes it*, such that 4 critical collisions can be built by two teams each following the letter of the spine. All fixes below are minimal: tighten AD-3/4/5/8/9, add one new AD (write-path ownership), add 4 convention lines, add 1 CI gate.

**Method:** for each stress point, name two concrete story-level units with plausible file paths, quote the AD text each satisfies, show the incompatibility, and give a quotable minimal AD/convention patch (in Chinese, spine style, so it can be pasted into the spine directly).

---

## F1 — [CRITICAL] AD-8 names the state machine but not the table: derived mastery has no home

**Units:**
- **Unit A** — `features/practice` story "mastery is per (user, question)": creates `question_mastery(user_id, question_id, streak, mastered_at)` in `practice/schema.ts`, recomputed by the single state-machine function in the attempt transaction.
- **Unit B** — `features/book` story "消灭 is per book item" (the PRD's metaphor is "消灭整个学习本"): adds `streak` / `mastered` columns to `book_items` in `book/schema.ts`, recomputed by importing the *same* practice state-machine function in the attempt transaction.

**Both obey (quote):** AD-8 "`streak`/`mastered` 等派生列只在 attempt 写入的**同一事务**内由 `practice` feature 的唯一状态机函数重算" — the rule pins *which function* and *which transaction*, never *which table*. AD-3 "每张表定义在所属 feature 的 `schema.ts`" — each unit puts columns in its own feature's schema, legitimately. AD-1 is satisfied by both (mutation via action).

**Clash:**
1. One question in two books gets two independent mastery states; "连续 3 次正确即消灭" (PRD §3) becomes ambiguous about which book's counter applies.
2. FR-29 "题库内单题一键列印" lets a parent grade a question that is in **no** book — Unit B's schema has nowhere to put the resulting mastery; Unit A's schema handles it fine.
3. FR-9 (goals) "未掌握优先" now reads an ambiguous predicate: not-mastered-in-any-book? in-the-current-book? per-question?
4. FR-15 "移出学习本，轨迹保留（不再参与统计）" contradicts Unit B: if mastery lives on `book_items`, removing the item destroys the very state AD-8 says must persist with `question_id` (AD-9 "轨迹随 question_id 保留").

**Minimal fix — tighten AD-8 (append):**
> 掌握派生状态的唯一载体是 practice feature 拥有的按 (user_id, question_id) 的表（如 `question_mastery`）；`book_items` 不携带任何掌握/连续列；"学习本消灭" 永远是派生读（本内全部母题在 `question_mastery` 中已掌握），不是存储列。

---

## F2 — [CRITICAL] AD-8 does not pin the attempt's key: mother id vs answered-entity id

**Units:**
- **Unit A** — `features/practice` story "attempts record what was answered": `attempts.question_id` = the answered entity (a `question_variants` row for FR-27, or the mother for print), mother resolved at read time by joining `question_variants`.
- **Unit B** — `features/practice` story "attempts record the mother": `attempts.question_id` = mother question id, plus nullable `variant_id` provenance column.

**Both obey (quote):** AD-8 "`attempts` 表 append-only（insert-only…）" and the same-mutation rule — neither reading violates it. AD-9 "AI 变式为 `question_variants` 行并强制关联母题" — both preserve the link. AD-1: both write via the one Server Action.

**Clash:** FR-13 requires the traffic light to cover "该题及其衍生变式题的作答". Unit A's readers must join-and-resolve mothers for every window read; Unit B's readers read the column. If A writes and B reads (or vice versa — e.g. the practice state machine written per A, the print grading sheet display written per B), lights double-count, drop, or misattribute print-graded mothers. Because both schemas satisfy every AD, the mismatch surfaces only at integration — or never, silently producing wrong 红绿灯.

**Minimal fix — tighten AD-8 (append):**
> `attempts` 同时写入 `question_id`（母题 id，插入时在同一事务内解析）与可空 `variant_id`（变式出处）；一切轨迹/红绿灯读路径只按 `question_id` 过滤，禁止读时经 `question_variants` 反解母题。

---

## F3 — [CRITICAL] Threshold change mid-history has no trigger owner (AD-8's "当前阈值作用于全部历史" is unenforceable as written)

**Units:**
- **Unit A** — `features/settings` story "FR-14 threshold setting": `settings/actions.ts` `updateThreshold` writes the row and calls `revalidatePath` — done. It obeys AD-1 (mutation = Server Action), the conventions (RSC + revalidatePath), and AD-8, because AD-8's recompute obligation is textually bound to *attempt writes* only ("只在 attempt 写入的同一事务内…重算").
- **Unit B** — `features/practice` story "state machine honors current threshold": every attempt-time recompute reads the threshold and applies it to full history. Also fully compliant.

**Both obey (quote):** AD-8 "阈值（默认 3）为用户设置项，重算时以**当前阈值**作用于全部历史" — Unit B honors it *at recalculation time*; nothing in the spine says a recalculation *happens* when the threshold changes.

**Clash:** after the user changes the threshold (e.g. 3 → 5), every not-yet-repracticed mother keeps its stale `mastered` flag — potentially **forever** if practice stops: the 庆祝态 (FR-28), M1 消灭率, and FR-9 recommendation ordering are all wrong until the next attempt, which may never come. Neither unit violated anything; the product invariant is broken by construction.

**Minimal fix — tighten AD-8 (replace last sentence):**
> 阈值与红绿灯窗口设置（FR-13/14）由 settings feature 写入，且必须在同一请求内同步调用 practice 导出的 `recomputeMastery(userId)`（幂等、只重写派生列、作用于全部历史）；attempt 时重算在事务开始时读取当前阈值。

---

## F4 — [CRITICAL] AD-3's cross-feature rule is read-only; `questions` gets three write owners and a forgeable `origin='ai'`

**Units:**
- **Unit A** — `features/book` story "FR-11② manual entry": `book/actions.ts` `addManualQuestion` does `db.insert(questionsTable)` importing the table from `bank/schema.ts`.
- **Unit B** — `features/agent` story "FR-19 confirm-add": `agent/actions.ts` `confirmExtraction(payload)` accepts the client-supplied extraction JSON and inserts it with `origin: 'ai'`.
- **Unit C** — `features/bank` story "FR-3 admin CRUD": `bank/actions.ts` `createQuestion` stamps `origin: 'official'`, `uploader_id: null`.

**All obey (quote):** AD-1 "一切 mutation = `feature/actions.ts` 中带 `"use server"` 的函数" — each write is a Server Action in a feature. AD-3 "feature A 需要数据 B 时调用 B 的 `queries.ts` 导出函数" — the spine's cross-feature rule covers **reads only**; cross-feature *writes* are unaddressed, so A and B writing bank's table directly satisfies the letter. AD-9 defines the fields (`visibility`, `uploader_id`, `origin`) but not *who stamps them*.

**Clash:**
1. Three write paths re-implement origin/uploader/visibility-default stamping; FR-35 署名 is forgotten on one path (e.g. Unit A forgets `uploader_id` for public manual questions) and no AD catches it.
2. Unit B's payload path **forges provenance**: extraction ran through lib/ai's structured-output + self-check (AD-5), but confirm-add receives *client* JSON — anyone can POST a fabricated "AI-extracted" question with `origin='ai'` that never passed self-check. AD-5's "自检失败…不入库" is unenforceable because nothing ties the stored row to the checked artifact. FR-19 requires staging somewhere between extract and confirm; the spine implies an extraction session (seed: "AI 提取会话") but no rule says confirm must validate against it.
3. M4 (确认添加数 ÷ 识别提取总数) and C1 require server-side extraction events — only possible with server-staged sessions, corroborating the hole.
4. Schema placement of `question_variants` (and feedback rows) is unpinned: practice and bank each have a defensible claim ("variants are questions" vs "variants are practice artifacts"), and the FK direction chosen determines whether `src/db/schema.ts` aggregation creates a feature-schema cycle.

**Minimal fix — new AD-11 (write-path ownership) plus AD-9 append:**
> **AD-11 — 表的写路径单一归属**：每张表恰有一个 owning feature；他 feature 只能经 owner 导出的 action/service 函数写该表，禁止在任何 `actions.ts` 直接 `db.insert/update` 他 feature 的表。`questions` 的一切写入（admin CRUD / 手录 / Agent 确认 / 导入）收敛到 `bank.actions.createQuestion/updateQuestion`，由它统一落 `origin`（admin→`official`，学生手录→`community`，Agent 确认→`ai`）、`uploader_id`、默认 `visibility:'private'`；`origin` 永远由服务端按渠道落章，绝不采信客户端断言。
> **AD-9 append：** `question_variants`、`question_feedback` 归 `practice` 拥有；`questions`/`votes`/标签表归 `bank`；`extraction_sessions` 归 `agent`；跨 feature FK 从 owner 的 schema 导入表定义。FR-19 确认添加必须引用服务端暂存的提取会话行（agent 拥有），不接受客户端携带的题目内容；学生编辑过的 AI 提取题仍为 `origin:'ai'` 并在确认时记录 `user_edited=true`（OQ1 题库导入 epic 启动时决定导入内容 origin）。

---

## F5 — [HIGH] AD-8 append-only × FR-3 admin delete: FK semantics unpinned = silent invariant violation or broken feature

**Units:**
- **Unit A** — `features/bank` story "admin deletes a question (FR-3)": defines `attempts.question_id → questions.id ON DELETE CASCADE` for convenient cleanup.
- **Unit B** — `features/practice` story "append-only forever": treats every row in `attempts` as permanent, per AD-8.

**Both obey (quote):** AD-8 "`attempts` 表 append-only（insert-only，永不 update/delete，纠错=新增一条）" — Unit B honors it; Unit A never updates/deletes attempts *by code*, but a question delete cascades rows away — the invariant is violated without any code path touching `attempts`. AD-9 "`questions` 是唯一题目注册表" + FR-3 "增、删、改、查" — Unit A implements the mandated delete. Alternatively Unit A chooses `ON DELETE RESTRICT`: now FR-3 delete fails for any practiced question — feature broken, also without violating any AD.

**Clash:** the spine's two strongest invariants (append-only trajectory; admin CRUD over the registry) collide on an unpinned FK policy, and both resolutions are bad: silent history loss, or an admin feature that errors.

**Minimal fix — tighten AD-9 (append):**
> 题目删除 = 软删（`archived_at`），从不物理 DELETE 被 `attempts`/`book_items`/`question_variants` 引用的行；FK 策略钉死：自 append-only 表（`attempts`）出发的 FK 只允许 `RESTRICT`，`book_items` 允许 `CASCADE`；append-only 表不得被任何 cascade/SET NULL 连带删除。

---

## F6 — [HIGH] The index.ts export face admits cycles: book ⇄ bank is forced by FR-36

**Units:**
- **Unit A** — `features/bank` story "FR-36 '已在学习本' badge": `bank/index.ts` exports the list view, which needs per-question membership → imports `book/index.ts` (`getBookMembershipByUser`).
- **Unit B** — `features/book` story "list view renders stems + lights": imports `bank/index.ts` (question content, AD-9 "题库读路径只经 bank") and `practice/index.ts` (mastery). Now practice→bank and book→bank→book: a 2-cycle at minimum, 3-cycles with goals.

**Both obey (quote):** dependency rule "features 之间只经 `index.ts` 导出面" — both imports go through index.ts exports exactly as prescribed. AD-9's read-path rule *obliges* book to import bank; FR-36 *obliges* bank to know book membership. The spine's rule constrains the *channel*, not the *shape* of the graph.

**Clash:** ESM tolerates cycles but bundle/init order becomes load-bearing, refactors tangle, and "目录即边界" silently dissolves. Nothing in the spine or the gates detects it.

**Minimal fix — new convention line + gate (land with first code commit per AGENTS.md lockstep):**
> feature import 图必须是 DAG：`src/app` RSC 页面负责跨 feature 组装（可调用多个 feature 的 query 导出并以 props 下传，如题库行的"已在学习本"），feature 组件互相不 import，共享 UI 只进 `src/components`；以 dependency-cruiser（或等价物）加入 Makefile GATES 防环。

---

## F7 — [HIGH] The traffic-light window is a derived read with no owner: three consumers re-derive it three ways

**Units:**
- **Unit A** — `features/book` story "list lights": reads raw attempts via `practice.queries.listAttemptsByQuestionIds` and windows the last 8 in the component.
- **Unit B** — `features/print` story "sheet detail status": re-derives lights (or hardcodes window 8) for its own display, window constant duplicated.
- **Unit C** — `src/components` `<TrafficLights>`: exists as a shared *component* (structural seed names it), but receives whatever shape each caller assembled.

**All obey (quote):** AD-3 "feature A 需要数据 B 时调用 B 的 `queries.ts` 导出函数" — Unit A complies by calling practice's export; AD-8 constrains *writes*, not windowed reads; the convention table gives 红绿灯 a shared *component*, never a shared *derivation*. FR-13 "最近 5–10 次（默认 8 次）" is a product constant with no stated owner.

**Clash:** same canonical attempts, three display shapes; the 5–10 window setting (if it becomes a setting) is sourced from settings in one consumer and hardcoded in another — "two components rendering the same canonical content differently," enabled by the component-sharing convention that stops one level short of the data.

**Minimal fix — tighten AD-8 (append) + settings ownership:**
> 红绿灯/窗口的唯一派生出口是 `practice.queries.getTrafficLights(questionIds, userId)`（返回展示形状）；消费方不得自行从 `attempts` 拼窗口；窗口大小（5–10，默认 8）与阈值同为 settings 拥有的用户设置项，经 settings 导出读取，禁止在消费 feature 内复制默认值。

---

## F8 — [MEDIUM] Public-bank membership derived vs materialized; 下架 has no state to live in

**Units:**
- **Unit A** — `features/bank` story "FR-35 按年级自动加入年级题库": materializes a `bank_grade_entries(question_id, grade)` row at publish; takedown deletes the row.
- **Unit B** — `features/bank` story "FR-37 下架": flips `visibility` back to `'private'` (the only legal target in the enum), leaving Unit A's row orphaned — or, if B instead deletes the question, F5's cascade problem reappears.

**Both obey (quote):** AD-9 "`visibility: 'private' | 'public'`" — B's flip is the enum's letter; A's materialization is unaddressed by any AD ("按年级自动加入对应年级题库" is ambiguous between derived and stored). FR-37 "人工下架" is mandated with no state to represent it.

**Clash:** takedown leaves phantom bank entries (A) or silently hijacks `visibility:'private'`, erasing the uploader's public context and muddying C4 (踩≥顶 signal) and FR-36 source display.

**Minimal fix — tighten AD-9 (append):**
> 年级题库成员资格永远是派生读（`visibility='public'` ∧ 题目年级标签），禁止物化行；`visibility` 增加 `'removed'`（仅 admin 可从 `public` 转入）：对学生端全隐藏，votes/轨迹/署名保留供 C4 与 admin 审核信号，上传者可见 removed 状态。

---

## F9 — [MEDIUM] The grade attribute has two owners — the spine's own seed creates them

**Units:**
- **Unit A** — `features/goals` story "FR-2/FR-6 onboarding + grade": stores `user_profile.grade` in `goals/schema.ts` (seed: "goals/ 目标/倒计时/推荐（FR-6..9）").
- **Unit B** — `features/settings` story "FR-6 可在设置中修改年级": stores `user_settings.grade_tag_id` in `settings/schema.ts` (seed: "settings/ 阈值等用户设置").

**Both obey (quote):** AD-3 "每张表定义在所属 feature 的 `schema.ts`" — each owns its table; AD-1 — both write via Server Actions. Nothing assigns the *grade datum* to a feature; the seed assigns FR-6 to goals and settings-surfacing to settings simultaneously.

**Clash:** two sources of truth for grade; FR-9's tag-matching reads one, the settings UI displays the other; onboarding writes one, settings edits the other.

**Minimal fix — convention line:**
> 用户级属性（年级等）唯一存于 settings 的 `user_settings` 表；goals 只拥有 `exam_targets`；FR-2 引导流程与 FR-6 修改一律调用 settings 导出的 action；年级存 bank 标签 id（FK），不存自由字符串。

---

## F10 — [MEDIUM] revalidatePath strings are a hidden cross-feature contract that drifts

**Units:**
- **Unit A** — `features/practice` `recordAttempt` revalidates hardcoded `'/book/[bookId]'`, `'/practice'`.
- **Unit B** — `features/book` refactor moves the book route under `/(user)/library/[id]`; book's own actions update their strings; practice's don't.

**Both obey (quote):** convention "服务端状态=RSC 直查 + `revalidatePath`" — both use revalidatePath correctly; no rule governs *whose paths* an action may revalidate.

**Clash:** after grading from print (FR-32), the book traffic light silently stops refreshing — a staleness bug invisible to both units' tests.

**Minimal fix — convention line:**
> 每个 feature 导出自己的路径构造器（或 feature-scoped revalidateTag）；action 只 revalidate 经所属 feature 路径模块产生的路径，禁止跨 feature 手写路径字符串。

---

## F11 — [MEDIUM] The "AI 流式" Route Handler exception is broad enough to swallow extraction, and it has no session gate

**Units:**
- **Unit A** — `features/agent` story "one streaming endpoint for chat and extraction": `/app/api/ai/route.ts` streams structured extraction JSON to the client (it is, after all, "AI 流式").
- **Unit B** — `features/agent` story "confirm-add persists what the client sends": Server Action writes the streamed payload (see F4). Additionally, the handler checks no session ("仅登录用户可触发" lives in Deferred, not in AD-5).

**Both obey (quote):** AD-1 "Route Handler 仅限 AI 流式与 presign…不得新增第三类业务 API" — Unit A's endpoint is literally AI streaming; Unit B's write is a Server Action. AD-5 "所有模型调用收敛在 `src/lib/ai`" — both call through lib/ai. AD-6 explicitly says presign "按 session 签发"; AD-5 says nothing about session on its Route Handler.

**Clash:** extraction moved into the streaming handler severs the structured-output+self-check provenance chain (client becomes the transport for "AI content"), and an unauthenticated AI endpoint is an open cost tap on the GLM key. AD-1's exception needs a scope, AD-5 needs a session gate.

**Minimal fix — tighten AD-1 and AD-5:**
> **AD-1 append：** "AI 流式" Route Handler 仅限 FR-20 对话讲解（不落库、不产生题目内容）；FR-18 批量提取是 Server Action（structured output + 自检），不走 Route Handler。
> **AD-5 append：** AI Route Handler 与 presign 一样必须先校验 Better Auth 会话，无会话即拒绝。

---

## F12 — [MEDIUM] Multi-book membership: unique constraint and the "已在学习本" shape are unpinned

**Units:**
- **Unit A** — `features/book` story "playlist semantics": `book_items` unique `(book_id, question_id)` — the same question may live in several books.
- **Unit B** — `features/bank` story "FR-36 badge": models "已在学习本" as a boolean derived from "exists any book_items row", and an import action that assumes exclusivity.

**Both obey (quote):** AD-9 "学习本 = `book_items(book_id, question_id)` 引用行" — the table shape is given, its uniqueness and cardinality are not; F1's fix (question-scoped mastery) makes multi-membership harmless *only if* both units agree it exists.

**Clash:** import flows that "move" instead of "add", badges that lie, and FR-15 移出 that removes the question from all books when the user meant one.

**Minimal fix — AD-9 append:**
> `book_items` unique(book_id, question_id)；同一题可入多本；导入=新增引用行（永不移动）；"已在学习本"按书展示（书名列表或计数），不用排除性布尔。

---

## F13 — [MEDIUM] AD-4's server-side re-check is pinned to a place, and Server Actions don't live there

**Units:**
- **Unit A** — `features/bank` admin story "FR-37 gate": role re-checked in the admin RSC page layout ("服务端二次校验不省" — satisfied).
- **Unit B** — `features/bank` admin actions `updateQuestion`/`removeQuestion`: assume the page-level gate.

**Both obey (quote):** AD-4 "`/admin*` 由 middleware 校验 role（服务端二次校验不省）" — Unit A's page check reads as satisfying it. But Server Actions are independently POSTable endpoints; the middleware/middleware+page path never executes on a direct action call.

**Clash:** every admin mutation is forgeable by any logged-in `role='user'` session while both units believe AD-4 is honored.

**Minimal fix — tighten AD-4:**
> 一切 admin 域 Server Action 的第一条语句调用 features/auth 导出的 `requireAdmin()`（会话 + role 断言）；页面与 middleware 的校验仅是 UX，不构成授权。

---

## F14 — [LOW] env bypass pressure: NEXT_PUBLIC leakage, duplicated product defaults, orphaned R2 objects

**Units:**
- **Unit A** — `features/print` client component composes `https://pub-<id>.r2.dev/…` from a hardcoded base or a raw `process.env.NEXT_PUBLIC_R2_PUBLIC_BASE` to render assets.
- **Unit B** — `features/practice` hardcodes `MASTERY_THRESHOLD_DEFAULT = 3` locally while `features/settings` keeps its own copy.

**Both partially obey (quote):** AD-2 "一切密钥走 Vercel 环境变量并在 `src/env.ts` 校验，代码中不得出现 `process.env.X!` 式裸取" — Unit A's non-secret, non-`!` read slips past the letter; convention "配置只经 `src/env.ts`（zod 校验）" doesn't address client-side config at all. AD-6 already stores full URLs in markdown, so Unit A needs no base URL at all — but nothing forbids the second pattern.

**Clash:** config forks; R2 uploads with no referencing content (presign issued, never confirmed) accumulate unbounded.

**Minimal fix — convention lines:**
> v1 不引入任何 `NEXT_PUBLIC_*`；客户端永远渲染内容中已存的完整 R2 URL（AD-6）；如确需客户端配置，单独经 `src/env.public.ts` zod 校验。产品默认值（阈值 3、窗口 8）只存在于 owning feature（settings）的导出常量中，消费方一律经导出读取。presign 签发记录待引用状态，上传后 N 天未被内容引用可清理（revisit：存储成本可见时）。

---

## F15 — [LOW] FR-32 auto-completion: a second mutation in a second transaction, across a feature boundary

**Units:**
- **Unit A** — `features/print` `gradeSheet`: inserts the attempt via practice's shared action (AD-8 compliant), then updates `print_sheets.status='completed'` in a **separate** transaction when it observes "all graded".
- **Unit B** — `features/practice` `recordAttempt`: its transaction covers attempt + mastery recompute only, per AD-8's letter.

**Both obey (quote):** AD-8's same-transaction rule binds attempt↔derived columns; nothing extends it to *caller-owned* entities updated by the same user action.

**Clash:** a crash between the two transactions leaves a graded-but-incomplete sheet or an auto-"completed" sheet with a missing attempt; FR-32 "全部批改后练习自动标记完成" is unreliable.

**Minimal fix — convention line:**
> 列印练习"完成"是派生读（全部条目已批改），不落存储标志；若必须落列，跨 feature 的连带更新须经 owner 导出的事务句柄共享同一事务，禁止第二个独立事务。

---

## F16 — [MEDIUM] NFR-4 (学生间数据严格隔离) has no enforcement point; ownership asserts are per-query folklore

**Units:**
- **Unit A** — `features/book` `getBook(bookId)`: filters by `session.user.id` — correct.
- **Unit B** — `features/print` `getPrintSheet(sheetId)` (or any later story): fetches by id only, because the page is behind login and the spine never says where isolation is enforced.

**Both obey (quote):** AD-4 guards admin surfaces; AD-3 governs table placement; the conventions cover session *acquisition*, not ownership assertion. NFR-4 is bound in the spine only via the PRD reference, with no architectural rule.

**Clash:** one query without the ownership predicate is a cross-student read (IDOR) invisible to review against the ADs.

**Minimal fix — convention line:**
> 一切用户域 query/action 的第一参数是经 Better Auth server client 取得的 `userId`（绝不接受客户端传入的 userId），并断言行属主；隔离在数据访问层强制（features/auth 导出 `requireUser()`），路由层只做 UX。

---

## Summary

| # | Sev | One-liner |
| --- | --- | --- |
| F1 | CRITICAL | Mastery derived state has no owning table → `book_items` vs per-question columns both "comply" |
| F2 | CRITICAL | Attempt key (mother vs answered entity) unpinned → traffic lights diverge |
| F3 | CRITICAL | Threshold change triggers no recompute → stale 消灭/庆祝态/M1 forever for untouched questions |
| F4 | CRITICAL | Cross-feature writes unowned → 3 writers stamp `questions`; `origin='ai'` forgeable via client payload; `question_variants` schema home unpinned |
| F5 | HIGH | Append-only attempts × admin delete: CASCADE silently violates AD-8, RESTRICT breaks FR-3 |
| F6 | HIGH | FR-36 forces a book⇄bank index.ts cycle; no DAG rule or gate |
| F7 | HIGH | Traffic-light window derivation has no owner → per-consumer re-derivation |
| F8 | MEDIUM | Public-bank membership derived-vs-materialized; `visibility` enum can't express 下架 |
| F9 | MEDIUM | Grade datum two owners (goals vs settings) — seeded by the spine itself |
| F10 | MEDIUM | revalidatePath strings drift across features |
| F11 | MEDIUM | "AI 流式" exception swallows extraction; AI Route Handler lacks a session gate |
| F12 | MEDIUM | Multi-book membership cardinality + "已在学习本" shape unpinned |
| F13 | MEDIUM | Admin role re-check placed where Server Actions don't execute → forgeable admin mutations |
| F14 | LOW | NEXT_PUBLIC/env bypass pressure; duplicated product defaults; orphaned R2 uploads |
| F15 | LOW | Print auto-completion = second mutation in a second transaction |
| F16 | MEDIUM | NFR-4 isolation has no enforcement point → one missing ownership predicate is an IDOR |

**Recommended spine edits (minimal diff):**
1. Tighten **AD-8** (F1, F2, F3, F7): name the mastery table; pin attempt keys; add threshold/window-change recompute trigger; name the traffic-light derivation export.
2. Add **AD-11 — 表的写路径单一归属** (F4): one owning feature per table; cross-feature writes only via owner's exported actions; server-side origin stamping; staged extraction sessions.
3. Tighten **AD-9** (F4, F5, F8, F12): schema ownership list; soft-delete + FK policy; derived bank membership + `'removed'` state; multi-book cardinality.
4. Tighten **AD-1/AD-5** (F11): scope the streaming exception to FR-20; extraction is an action; session gate on both Route Handlers.
5. Tighten **AD-4** (F13): `requireAdmin()` in every admin action. Add convention line for **F16** (`requireUser()` ownership asserts).
6. Add **4 convention lines** (F6 DAG+gate, F9 settings-owns-attributes, F10 path builders, F14 env/defaults) — plus the dependency-cruiser gate lands with the first code commit per AGENTS.md lockstep.
