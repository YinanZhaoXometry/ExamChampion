# Spec: 我的年級 + 練習紙版式 + 每字寫幾遍 (Phase 8)

The owner's requests of 2026-12-03, verbatim intent:

1. 「我需要设置我的学生的年级，如果是三年级的话，就只展示三年级的生字词」
   — the student's grade becomes a setting the 語文 screens read; the List
   defaults to it.
2. 「上面的方格子应该跟拼音的数量，就是跟字的数量，一一对应。如果三个字，
   就只有三个字的方格子。每个方格子上面应该是拼音的位置」— one row per
   生字詞, one box per character, that character's pinyin above its box.
3. 「这个方格子大小你应该符合，差不多一般人写字的大小就行了，可以稍微大一点。
   现在的大小稍微大了一点点」— fixed ~14mm 田字格 (was ~21–22mm fluid).
4. 「打印的时候，我点击打印的时候，应该也是一样的效果」— screen preview and
   the browser's print output stay one DOM (the existing print-CSS pattern).
5. (added after the plan was approved) 「在打印那个页我可以选择一个字写几遍」
   — the picker offers 每字寫幾遍 1–5 for a 抄寫 Sheet.

Chosen layout (AskUserQuestion, 2026-12-03): 一詞一行 — a model row
(pinyin per box, model character in the box) plus N empty practice rows;
a 默寫 Sheet is all-empty boxes with per-box pinyin and the hint.

## Implementation decisions

- 我的年級 stores in `user_settings.grade` (math-champion's P1–S6 codes) and
  saves through the transitions engine's `updateGuidance` — the same write
  path as `/math/settings`, so the 數學 replay is never bypassed. P1–P6 map
  to the 生字詞 codes p1–p6 (`vocabGradeFor`); S-levels and unset name no
  vocab grade and the List shows all grades.
- An explicit `?grade=all` beats the default so 全部 stays reachable once a
  default exists; the 全部 pill then links `?grade=all`.
- Box geometry is millimetres in the DOM (`width: 14mm`), so the screen
  preview is the physical size and `window.print()` prints the same boxes.
- The pinyin snapshot stays one owner-editable string per item; the boxes
  split it per character (`syllablesForLine`) and fall back to one centered
  line above the row whenever syllables and characters do not line up.
- 每字寫幾遍 is a column on `sheets` (`repetitions`, default 2), fixed when
  the Sheet is made — the same snapshot semantics as `kind`. A recall Sheet
  is always 1. Pagination becomes `perPageFor(kind, repetitions)`; the
  默寫 page keeps the stage-1 ten blocks.

Out of scope: the overall UI overhaul (synapse design system) — Phase 9.
