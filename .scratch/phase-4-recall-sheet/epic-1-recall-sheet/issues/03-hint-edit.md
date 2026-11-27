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

- [x] 單個錄入 saves the 提示 with a new 生字詞 and with an edited one; leaving it blank clears the hint
- [x] the 默寫 preview's pinyin is correctable and persists, as on a 抄寫 Sheet
- [x] typing 學校 into the 學 block and leaving the field saves it: the List's edit dialog then shows 學校, and the note reads 印出來會是：□校
- [x] the printed page shows □校 and never 學校: the input itself is not what prints
- [x] a hint of 21 characters is refused with 提示最多 20 個字 in both places; leading and trailing spaces are trimmed before the count
- [x] a failed save keeps the typed text and shows the error inline under the field
- [x] an item whose 生字詞 was deleted shows no hint input and does not break the page
- [x] seam: the hint cap (trim; 20 passes; 21 refused)

## Comments


- 2026-11-27, done by the agent session. Driven in headless Chrome: the preview's hint inputs carry the 生字詞's hints (友誼, 學校, blank) with the notes 印出來會是：友□ / □校; typing 聰明人 shows □□人 while typing and saves on blur; 21 characters are refused with 提示最多 20 個字 and the text stays; a blank clears the hint. The List's 單個錄入 dialog has 提示 as its third field in both forms: it prefills 學校, saves 上學, adds 朋友 with a trimmed 好朋友, and refuses a 21-character hint. A recall Sheet whose 生字詞 was deleted renders with one hint input fewer and no error. On paper (headless Chrome → PDF) only the computed hints appear: the hint input is print-hidden and a `print-only` static text carries them, because a browser prints an input's raw value. The hint line is reserved on paper (`min-h-5`) so a block without a hint keeps the height of one with it.
