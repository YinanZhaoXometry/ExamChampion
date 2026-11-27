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

- [x] the switch is a real radio group (fieldset with a legend) above the 年級 sections, two options each with its one-line note; 抄寫 is selected on load
- [x] 生成練習紙 with 默寫 chosen creates a Sheet that opens as 默寫; with 抄寫, one that opens as 抄寫
- [x] a Sheet's kind does not change afterwards: reprinting an old Sheet prints its own kind
- [x] the sessions list and the marking view show 抄寫 or 默寫 per Sheet, read from one constant set
- [x] switching the kind changes nothing on screen or in the database until 生成練習紙
- [x] seam: a kind outside the two is refused and nothing is created

## Comments


- 2026-11-27, done by the agent session. Driven in headless Chrome through the dev server: 抄寫 selected on load; 默寫 chosen changes nothing until 生成練習紙; with 默寫 the Sheet opens as 默寫 (printed hints only, no model), with the default it opens as 抄寫 with its models; the sessions list and the marking view carry the kind chip. Two lessons for whoever drives this app: open the dev server as `http://localhost:<port>` — Next 16 blocks its dev resources from `127.0.0.1` and no page then hydrates — and wait for hydration to settle before the first click, or a click lands as a native toggle and is undone by the first re-render.
