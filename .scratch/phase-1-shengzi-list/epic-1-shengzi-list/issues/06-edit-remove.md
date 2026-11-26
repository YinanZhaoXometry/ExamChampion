# 06: Edit and remove — fix mistakes deliberately

**What to build:** each row gains edit and 刪除 actions. Edit opens the
單個錄入 dialog titled 單個錄入, prefilled with the row's word and grade;
儲存 updates the row in place with the same pending/error behavior as adding
(the duplicate check applies, the row's own current text does not count as
its own duplicate). 刪除 opens `window.confirm(確定刪除？)`; confirming hard
deletes with no undo — re-adding is the owner's recovery path. Nothing
auto-saves.

Spec: [spec.md](../spec.md) · UI: UX spines Component Patterns (Edit dialog,
Remove), Flow 2, Interaction Primitives (delete is the only destructive act) ·
IDs: R3, FR-3.

**Blocked by:** 02-add-single (reuses its dialog).

**Status:** ready-for-agent

- [ ] editing a word updates text and/or 年級 in place; the list reflects it after refresh
- [ ] editing to another row's exact text is refused inline; editing a row leaving its own text unchanged saves fine
- [ ] 刪除 confirms then hard-deletes; cancel keeps the row
- [ ] a moved (re-filed) 生字詞 appears in the new 年級 section and nowhere else
- [ ] unit tests at the spec's seam: edit-path validation (duplicate-excluding-self, grade change) and remove
