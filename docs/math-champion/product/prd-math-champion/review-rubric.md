# PRD Quality Review — Math Champion PRD (prd-math-champion.md)

Reviewed 2026-11-23 against `prd-validation-checklist.md`. Stakes: hobby/solo personal project, family-use web app; PRD feeds UX/architecture (chain-top for downstream, not a launch/greenlight doc). Calibration: rigor light, substance bar applies.

## Overall verdict

Strong for its stakes. This is a thesis-driven, prototype-informed PRD — the core loop (§3) genuinely organizes every feature, non-goals are specific and include a real carve-out for 顶/踩, assumptions are indexed, and the metrics validate the thesis rather than activity. What's at risk: two requirement-level holes downstream will hit early — FR-9's goal→knowledge-point matching has no defined inputs (a v1 goal, G4, depends on it), and the new print-practice flow (FR-29..32) assumes a marking "家长" that the single-account model (A8, FR-1) never defines, while exposing all answers to whoever holds the login. Fix those, pin FR-25's composition and update timing, and give C1 a capture affordance, and this is ready to feed UX/architecture.

## Decision-readiness — adequate

Decisions are stated as decisions. §2's non-goals are unusually honest for a hobby PRD: they name what's excluded (payments, parent sub-accounts, native app, ML, English UI) and, better, carry an explicit carve-out — "社区评论、关注、积分等社交体系（v1 题库互动仅'顶/踩'，见 FR-35）" — which anticipates the "isn't public sharing social?" objection instead of dodging it. Open questions (OQ1–OQ3) are actually open, correctly marked non-blocking, and correctly parked (content cold start, round scoring, re-add semantics). The assumptions section is written for exactly the review pass it's now getting ("Fast path 推断项，review 时请重点确认").

Two real tensions are present but unnamed:

1. **The print-practice actor hole.** FR-31 makes the in-progress practice detail page show "所有题目的答案与解析" and FR-32 says "家长在详情页批改（对/错）". But A8 declares "单学生账号自用/家用，无家长监护子账号" and FR-1 makes Google login the only auth. There is no parent actor in the system — "家长" is whoever is logged in, which in family use is usually the child. As written, the system cannot distinguish marker from student, and the default path hands the child every answer before the paper work is done. The trust model (parent physically present? answers hidden until per-question marking? print-only reveal?) is a real product decision the PRD silently assumes. This is the newest section (prototype iteration) so the mental model probably exists — it just never landed in the doc.

2. **Self-report integrity.** The entire mastery signal (FR-27 自报对/错 → FR-14 连续 3 次正确 → M1 消灭率 north star) rests on a child honestly reporting wrong answers. FR-32's parent marking partially mitigates for paper practice; screen practice has nothing, and the PRD never acknowledges the risk. Addendum §1 point 2 gets halfway there (Khanmigo warning, answer-gating "待 UX 阶段决策") but that tension is invisible from FR-20/FR-27 themselves.

### Findings
- **high** Print-practice "家长" actor undefined; answers exposed to the account holder (FR-31, FR-32, vs A8 + FR-1) — With no parent role, "家长批改" is performed by whoever logs in (typically the child), and FR-31's detail page shows all answers/解析 for an in-progress practice before the paper work is marked. The flow's own purpose (honest assessment away from screens) is undermined by its default visibility. *Fix:* One sentence naming the trust model — e.g., answers hidden per-question until that question is marked, plus an explicit note that marking is trusted to the supervising adult under the single account (or add a lightweight "批改模式" toggle).
- **medium** Self-report integrity tension unnamed (§3, FR-27, FR-14, M1) — A child misreporting errors silently corrupts mastery tracking and the north-star metric; the PRD treats 自报 as settled ("已确认" A3) without acknowledging the failure mode. *Fix:* Keep the decision, but name the residual risk in §3 or §7 and point at the partial mitigations (FR-32 parent marking; addendum's answer-gating note for FR-20).
- **low** Answer-gating decision not traceable from the FR (FR-20) — "讲解不产生新记录" but nothing in FR-20 hints that 讲解 might leak answers; the "先不出完整答案" deferred decision lives only in addendum §1. *Fix:* Add "[NOTE: 先不出完整答案为 UX 阶段决策，见 addendum]" to FR-20.

## Substance over theater — strong

Almost nothing here is furniture. There are no personas to inflate (the two roles in §1 drive real requirements). NFRs carry product-specific thresholds, not boilerplate: NFR-1 names the exact breakpoint (≥1024px → three columns) and the degradation behavior; NFR-2 gives 首屏 < 2s, 切换 < 300ms, 50+ 题流畅. The competitive grounding lives in the addendum with named, priced alternatives (Think Academy, 内地学习机, Mathpix) rather than a differentiation section written for the template. FR-22's three strategies each carry a distinct verification intent (套用 / 举一反三 / 深度拓展) — that's earned specificity.

The one substantive flaw is a metric measuring an affordance that doesn't exist: C1 counts "学生标记'题目有问题'" but no FR provides a flag control — FR-19's editing happens pre-confirm on extracted previews, and FR-20 讲解 is not a report channel. Either the metric dies on arrival or someone invents the affordance later without a requirement backing it.

### Findings
- **medium** C1 has no capture affordance in any FR (§6 C1) — "学生标记'题目有问题'" exists in no requirement; the counter-metric references behavior the product doesn't specify. *Fix:* Add a small FR (per-question "题目有问题" flag on variants/AI-extracted questions, feeding the admin queue FR-37) or re-spec C1 to an observable signal.
- **low** NFR-3 "必须有解且数值严谨" has no in-PRD verification story (§5 NFR-3) — Acceptable as a deliberate deferral (addendum §2 proposes 生成后自检 for architecture), but downstream should not assume prompt quality alone meets NFR-3. *Fix:* One clause in NFR-3 pointing at the deferred mechanism.

## Strategic coherence — strong

The PRD has a thesis and it holds: 目标导向 (FR-6..9) + 彻底掌握 (the 收录→变式→消灭 loop) with the playlist metaphor as the unifying frame. §3's loop statement is load-bearing — every FR in §4.3–4.7 maps onto a loop stage, and the prototype-validated additions (FR-29..32 paper practice) extend the loop rather than bolt onto it (screen + paper are explicitly "两者并列"). Success metrics validate the thesis: M1 消灭率 is the mastery thesis made measurable; M3/M4 measure loop health, not DAU theater. Counter-metrics C1–C4 exist and are specific.

The community-contribution block (FR-33..37) is the one place the arc isn't argued. It is justifiable — public contributions are the organic answer to OQ1's cold start, and C4/FR-37 make voting an admin triage signal — but the PRD never connects those dots, and it never weighs the operational commitment: a solo owner is signing up to run a UGC pipeline with review/下架 duties (FR-37) and a quality metric to watch (C4). For this stakes that may be perfectly acceptable; it should at least be a visible choice.

### Findings
- **medium** UGC/moderation ops burden unnamed for a solo owner (§4.9, FR-35, FR-37, C4) — Public sharing + voting + admin review is a real ongoing operations commitment that §2's non-goals (which carefully exclude heavier social features) never weighs. *Fix:* One sentence in §4.9 naming the burden and the fallback (e.g., voting + report-driven 下架 only, no proactive review queue in v1), so the scope is a decision rather than a default.
- **low** FR-34..36 never tied to OQ1 cold start (§4.9 vs §7 OQ1) — The community block is the natural answer to content supply, but the PRD leaves the connection implicit. *Fix:* A clause in OQ1 or §4.9 noting public contribution as the organic supply path.

## Done-ness clarity — adequate

Most FRs are testable as written — FR-13 (last N lights, default 8), FR-14 (streak rule + reset + configurable threshold), FR-19 (unconfirmed AI output must not write to the book), FR-24 (variants not standalone list items), FR-30 (A4 layout enumerated per element), FR-35 (one vote per person, changeable, signature recorded) would all survive contact with story creation. NFR-1 and NFR-2 have bounds. The gaps cluster where a mechanism is named but its inputs or timing are not.

The worst is FR-9: "按年级 + 考试目标匹配知识点标签" — but FR-7 defines an exam goal as only "目标名称 + 目标日期". A free-text name and a date carry no knowledge-point linkage, so the second matching input is undefined. An implementer must either silently reduce FR-9 to grade-only matching (gutting G4's "相关题目推荐") or invent a mapping. Compounding it, FR-2 lets grade selection be skipped, which would silently disable the whole recommendation surface.

Second: FR-25's round semantics. "按学习本未消灭题目生成题单" doesn't say whether the round presents freshly generated 变式题 (in which case FR-24's accounting applies) or replays the 母题 themselves. And "完成后汇总本轮正误并统一更新轨迹" contradicts FR-28's "每次自报实时更新红绿灯与掌握状态" — two different update models for the same self-report act, with no rule for which applies when.

### Findings
- **high** FR-9's matching inputs incomplete — goal→knowledge-point mapping undefined (§4.3 FR-9, FR-7; also FR-2) — FR-7 goals carry only 名称+日期; "按考试目标匹配知识点标签" is not implementable as specified, and FR-2's skippable grade silently disables FR-9/G4. *Fix:* Either add a 知识点/考试范围 field (or preset) to FR-7 goals, or scope FR-9 to grade-only matching for v1; state the skipped-grade fallback (empty recommendations, prompt to set grade).
- **medium** FR-25 round composition and update timing ambiguous (§4.6 FR-25 vs FR-28, FR-24) — Round items: fresh 变式题 or the 母题? Trajectory update: deferred batch ("统一更新") or real-time per FR-28? Both affect the data model and NFR-3 AI load. *Fix:* One sentence each — e.g., "每道题生成一道新变式（计入母题轨迹，FR-24）" and "每题自报即实时更新（同 FR-28），'汇总'仅指轮末统计页".
- **low** FR-13's "最近 5–10 次（默认 8 次）" — configurability unstated (§4.4 FR-13) — Is 5–10 a user setting (alongside FR-14's threshold in 设置) or just the spec range? §3's definition omits the window entirely. *Fix:* "固定 8 次" or add to the 设置 FR.
- **low** FR-30 "题头" contents unspecified (§4.8 FR-30) — PDF generation needs to know what's in the header (book name? question source/id? date? 知识点?). *Fix:* Enumerate header fields.
- **low** FR-12 claims Mermaid covers "几何示意" (§4.4 FR-12) — Mermaid doesn't do geometry; real geometric figures will be SVG/image paths. The parenthetical could mislead UX/architecture on rendering expectations. *Fix:* Drop 几何示意 or reword to 流程/逻辑图.

## Scope honesty — strong

Omissions are explicit. §2 does real work — seven non-goals, each with a reason or a pointer, including the two-level carve-out that keeps 顶/踩 from contradicting the "no social" goal. Every inference the user didn't directly confirm is tagged inline and indexed in §7 (A1–A10), with the review-relevant ones (A1/A2/A5/A7) correctly surfaced. OQ1–OQ3 are genuinely open with no rhetorical answers. De-scoping is visible, not silent — e.g., A6 honestly notes the admin boundary was only "以'切换身份'演示" in the prototype.

Two honesty gaps: the FR-31/32 parent-actor trust model (covered under Decision-readiness — the PRD assumes a supervisor role its own account model excludes), and the UGC ops commitment (covered above). One smaller one: public-question lifecycle from the student side.

### Findings
- **low** Public-question lifecycle on the student side unspecified (§4.9 FR-34, FR-35) — Visibility is set only at creation ("可设置公开/私人，默认私人"); nothing says whether a student can later un-share, edit, or delete a public question, or what happens to votes/signature then. FR-37 gives the admin 下架 but not the author any control. *Fix:* One sentence — e.g., "作者可随时改回私人或删除；删除即从公开题库移除".

## Downstream usability — strong

This PRD is unusually clean to source-extract from. FR-1..37 contiguous, unique, no gaps; inline cross-references all resolve (FR-2→FR-6, FR-3→FR-12, FR-11→FR-18, FR-16→NFR-1, §1 and §4.2→FR-37, §2 non-goals→FR-9/FR-35). The §3 glossary terms (母题、变式题、学习本、消灭、红绿灯) are used consistently across FRs and metrics — M1's "已消灭母题数" parses against the §3 definition without translation. Each FR is self-contained enough to be cited alone (Sofia-style FR-id sourcing will work). No UJs, and none needed at this stakes — §3's loop statement plus the two roles in §1 carry the journey context a UJ would; see Shape fit.

The only roundtrip defect is mechanical: A6 is indexed in §7 but never tagged inline anywhere (see Mechanical notes).

### Findings
(none beyond mechanical notes — the assumption-index miss is listed there.)

## Shape fit — strong

Right shape for the stakes. Hobby/solo + chain-top is exactly the combination where this PRD's choices pay off: capability-spec FRs with IDs, a lean NFR set with real bounds, no personas, no UJ overhead, metrics kept small and thesis-linked (8 total is arguably generous for a family app, but each earns its place and none is vanity). The prototype-validated additions (FR-29..37) arrive as requirements, not as a validation narrative clogging the PRD. Nothing is over-formalized; the one under-formalized area (no UJs for a consumer-family product) is a deliberate, defensible call given a validated prototype — if UX later wants a spine, the 收录→练习→消灭 loop is the single candidate, and it's already written in §3.

### Findings
(none.)

## Mechanical notes

- **Assumptions Index roundtrip miss: A6** — indexed in §7 ("网站管理员是独立角色…账号授权沿用 Google 白名单思路") but never tagged inline. Natural anchors: FR-1 or the §1 admin role bullet. All other index entries (A1–A5, A7–A10) appear inline at their FRs.
- **§7 assumption list out of order** — A9/A10 appear before A7/A8; looks like append-without-resort. Cosmetic, but it makes the "A1–A10" set harder to scan.
- **Confirmation status recorded inconsistently** — A3 is marked "（已确认）" inline; A4 was also explicitly confirmed (per review context) but carries no marker. Either mark confirmed assumptions uniformly or state the convention in §7's intro.
- **Term drift: 网站管理员 / 网站管理人员 / 管理员** — §1 defines "网站管理员（网站管理人员）", FR-37 uses "网站管理人员", A6 uses "网站管理员". Pick one canonical form for downstream (FR-37's is the most precise).
- **Minor glossary drift: 红绿灯 definition vs FR-13** — §3 defines 红绿灯 without the "最近 5–10 次（默认 8 次）" window FR-13 adds; downstream reading only §3 would miss the window.
- **ID continuity clean** — FR-1..37 contiguous and unique; M1–M4, C1–C4, NFR-1..5, A1–A10 (all indexed), OQ1–OQ3 contiguous; every inline cross-reference resolves.
- **Script note** — the PRD is written in simplified Chinese while the product UI is declared 繁體中文 (§1). Harmless, but any UI copy that lands downstream should be traditional.
