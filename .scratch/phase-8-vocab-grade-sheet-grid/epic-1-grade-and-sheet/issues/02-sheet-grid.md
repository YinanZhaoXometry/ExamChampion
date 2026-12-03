# 02: 練習紙版式

**What to build:** one row per 生字詞 — a model row with that character's
pinyin above each box and the model character in the box, then empty
practice rows of the same boxes; a 默寫 block is all-empty boxes with
per-box pinyin and the hint. The 田字格 is a fixed 14mm square (8.5mm model
character), boxes = characters (`Array.from`), `flex-wrap` guards long
words. The pinyin snapshot stays one editable string; the boxes split it
(`syllablesForLine`) and fall back to one centered line when syllables and
characters do not line up. The editable input never prints; the printed
pinyin is the per-box rendering. Print parity via the existing
`@page A4` / `print-hidden` / `print-only` mechanism unchanged.

Spec: [spec.md](../spec.md) (Implementation decisions, boxes and syllable
bullets).

**Status:** done

- [x] `pinyinSyllablesFor` gives one syllable per character, empty for what
      pinyin-pro cannot read, with tests; `pinyinFor` keeps its output
- [x] `syllablesForLine` splits only one-to-one lines, null otherwise, with
      tests
- [x] a 3-character word renders 3 boxes per row (model + practice), pinyin
      above each model box
- [x] the 田字格 measures 14mm on screen and on paper; the model character
      is 8.5mm Kai
- [x] a 默寫 block: per-box pinyin over empty boxes, hint line, flags intact
- [x] `window.print()` output matches the preview (no input chrome, per-box
      pinyin on paper)
- [x] typecheck, lint and the unit tests pass

- 2026-12-03, done by the agent session in the worktree. DOM checks on the
  dev server: a copy Sheet of 誼/學/聰明/一鳴驚人/圖書館 (11 characters) at
  每字寫幾遍 2 renders exactly 33 boxes (11 model + 2×11 practice) and 11
  pinyin slots on the model rows; the first box measures 52.9px = 14mm at
  96dpi. The recall Sheet renders 11 empty boxes, zero `.kai-char`, and 11
  per-box syllables (一 reads yì under toneSandhi). Printed to PDF through
  headless Chrome with `preferCSSPageSize`: exact A4, one page for five
  words, no screen chrome on paper, per-box pinyin printed above each box,
  and the bbox math pins the pitch at 45.34pt = 16.00mm between character
  centers (14mm box + 2mm gap). `kai-multi`/container-query sizing and the
  separate `PinyinInput` export are gone — `CopyBlock` owns its pinyin line
  (the input is print-hidden now; the paper prints the per-box rendering).
