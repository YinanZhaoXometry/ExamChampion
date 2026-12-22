# Issue 04: the preview shows the hint as stored

Status: done

Blocked by: 03 (found there)

Found in the walk (2026-12-22): on a 默寫 Sheet's preview, a hint typed in
Simplified (聪明的孩子) was saved Traditional, but the field kept the typed
text and `useSavedLine` set its "saved value" to that — so the printed-form
note and the paper's own hint line printed 聪□的孩子 until the page was
reloaded. The DB was right; the paper was not (RULE-8).

- [x] `src/features/sheet/actions.ts`: `updateShengziHint` returns the hint
      as stored (`{ ok: true; hint }`)
- [x] `src/features/sheet/components.tsx`: `useSavedLine` takes the text as
      stored from every save (`{ ok: true; saved }`, required — a save that
      forgot it does not type-check), puts it in the field if the field was
      not typed on since, and keeps it as the paper's value; the pinyin
      line's save hands back the trimmed value through `savePinyin`
- [x] the printed-form note (印出來會是) follows the saved hint, as the paper
      does — while typing it no longer echoes the typed text
- [x] walked again on the rebuilt server: after the blur the field reads
      聪明的孩子, no Simplified character is anywhere on the page, the DB is
      Traditional; the pinyin line saves trimmed ("cōng") as before
