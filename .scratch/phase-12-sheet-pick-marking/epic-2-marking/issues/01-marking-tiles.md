# Issue 01: the marking view's words as tiles, several to a row

Status: done

- [x] `src/features/sheet/marking-view.tsx`: a grid of tile buttons — the
      word, its pinyin, a tick that fills when tapped; 仍未會 on a tapped
      tile; the marked view's tiles with 已會 / 未會
- [x] `src/app/marking/[id]/page.tsx`: the wide shell, so the row holds more

Notes, 2026-12-06: the word's state is a small tag on the tile's top-right
corner (仍未會 when tapped; 已會 / 未會 on a marked Sheet), so a tile keeps
its size when it is tapped — a label inside made the tapped tiles taller and
wrapped their pinyin. Walked at 1440px: seven tiles to a row, 151 × 66px each,
the tapped ones the same; 完成批改 moved the three tapped words to 未會 and
the other twelve to 已會 (read back from the database).
