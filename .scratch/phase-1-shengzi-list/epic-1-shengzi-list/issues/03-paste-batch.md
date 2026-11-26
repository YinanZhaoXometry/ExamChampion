# 03: Paste batch — 批量貼上 dialog with dedupe

**What to build:** the owner clicks 📋 批量貼上 and pastes a block into a
textarea; tokens split on newlines and spaces, empty lines ignored; the live
count 共 N 個 updates as tokens parse. One 年級 select applies to the whole
block — a batch never spans grades. 儲存 shows 處理中…, the server dedupes
against the whole List by trimmed text, and the dialog swaps to the result
line 新增 X 個，略過重複 Y 個 behind a 完成 action; the list has already
refreshed. Retrying the same paste is safe: dedupe absorbs what landed.

Spec: [spec.md](../spec.md) · UI: UX spines Component Patterns (批量貼上),
State Patterns (Success), Flow 1 · IDs: R1, FR-1, grilling decision
2026-11-27 (uniqueness by text alone across grades).

**Blocked by:** 01-scaffold-tracer.

**Status:** ready-for-agent

- [ ] pasting 14 tokens with 2 pre-existing adds 12, skips 2, reports 新增 12 個，略過重複 2 個
- [ ] all new rows land 未會 in the chosen 年級 section; a batch never spans grades
- [ ] live count updates as tokens parse; empty lines never counted
- [ ] pending label 處理中…; failure keeps the textarea intact and errors inline; retry is idempotent
- [ ] unit tests at the spec's seam: token parsing (newlines, spaces, empties, trim) and batch dedupe partitioning (new vs skipped)
