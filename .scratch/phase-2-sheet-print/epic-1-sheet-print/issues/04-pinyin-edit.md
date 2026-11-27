# 04: Pinyin edit — correctable on the preview, persisted to the session item

**What to build:** on the preview, each block's pinyin line is an editable
input (styled like sheet text, minimal chrome); on blur a server action
persists the new pinyin to that session item; the printed sheet uses the
persisted value. No toast; a failure keeps the edited text in the input with
an inline danger line.

Spec: [spec.md](../spec.md) (FR-5: pinyin correctable before printing) · UI:
UX spines Component Patterns (Sheet block), State Patterns (pinyin corrected)
· IDs: R5, FR-5.

**Blocked by:** 01-sheet-tracer.

**Status:** ready-for-agent

- [x] editing a block's pinyin and leaving the field persists it; the printed sheet uses the edited value
- [x] re-printing the same session later shows the corrected pinyin (session snapshot semantics)
- [x] failure keeps the edit in the input with an inline danger line; no toast
- [x] unit tests at the seam: the update action's input validation (empty pinyin allowed? — spec: pinyin not null default ''; empty string allowed, it just prints blank)

## Comments

- 2026-11-27, done by the agent session; two-axis review findings fixed before merge (layoutSheet and PinyinInput wired into the preview, ordered items, transactional create, kai sizing via container queries, picker empty states and chips; spec amended: grade lives on items).
