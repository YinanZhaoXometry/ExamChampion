# 03: Hint edit — the 提示 field on the List, the hint input on the 默寫 preview

**What to build:** a user gives, changes and clears a hint in two places. On
the List, 單個錄入 (its add and its edit form) gains an optional 提示 field. On
the 默寫 preview, each block's hint input shows the 生字詞's hint and saves on
blur to the 生字詞 itself, so the next Sheet carries it; under it a screen-only
note 印出來會是：… appears whenever the printed form differs from what was
typed. A hint is trimmed and at most 20 characters; a longer one is refused
with 提示最多 20 個字. A failed save keeps the typed text and says 儲存失敗，請再試一次.

Spec: [spec.md](../spec.md) (Implementation Decisions: hint length, saving a
hint, the List dialog, preview data) · UI:
[EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md)
(Recall block, 提示 field) · IDs: R3, R2.

**Blocked by:** 01-recall-tracer.

**Status:** ready-for-agent

- [ ] 單個錄入 saves the 提示 with a new 生字詞 and with an edited one; leaving it blank clears the hint
- [ ] the 默寫 preview's pinyin is correctable and persists, as on a 抄寫 Sheet
- [ ] typing 學校 into the 學 block and leaving the field saves it: the List's edit dialog then shows 學校, and the note reads 印出來會是：□校
- [ ] the printed page shows □校 and never 學校: the input itself is not what prints
- [ ] a hint of 21 characters is refused with 提示最多 20 個字 in both places; leading and trailing spaces are trimmed before the count
- [ ] a failed save keeps the typed text and shows the error inline under the field
- [ ] an item whose 生字詞 was deleted shows no hint input and does not break the page
- [ ] seam: the hint cap (trim; 20 passes; 21 refused)

## Comments
