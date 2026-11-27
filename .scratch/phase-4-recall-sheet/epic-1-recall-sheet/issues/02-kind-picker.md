# 02: Kind picker — 練習種類 on the picker, the kind kept on the Sheet

**What to build:** the picker's 練習種類 switch — 抄寫 · 有範字可照著寫 / 默寫 ·
只有拼音和提示，憑記憶寫 — with 抄寫 selected on load. 生成練習紙 stores the
chosen kind with the Sheet and opens the preview in that kind. The sessions
list and the marking view show each Sheet's kind chip, 抄寫 or 默寫. The
server refuses a kind outside the two.

Spec: [spec.md](../spec.md) (Implementation Decisions: kind choice, kind
labels) · UI: [EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md)
(練習種類 switch, Kind chip) · IDs: R1; RULE-2.

**Blocked by:** 01-recall-tracer.

**Status:** ready-for-agent

- [ ] the switch is a real radio group (fieldset with a legend) above the 年級 sections, two options each with its one-line note; 抄寫 is selected on load
- [ ] 生成練習紙 with 默寫 chosen creates a Sheet that opens as 默寫; with 抄寫, one that opens as 抄寫
- [ ] a Sheet's kind does not change afterwards: reprinting an old Sheet prints its own kind
- [ ] the sessions list and the marking view show 抄寫 or 默寫 per Sheet, read from one constant set
- [ ] switching the kind changes nothing on screen or in the database until 生成練習紙
- [ ] seam: a kind outside the two is refused and nothing is created

## Comments
