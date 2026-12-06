# Spec: 批改 — tiles, delete, the Sheet again (Phase 12, Epic 2)

The owner's words of 2026-12-06, verbatim:

> 批改列表需要支持删除，
> 批改里面的字现在一个字一行太占位置，可以调整成多个字一行，但是需要方便鼠标点击
> 批改页面也需要有个入口重新预览已经生成好的练习纸并重新打印。

## Decisions

- **Several to a row.** The marking view shows each 生字詞 as a tile — the word in bold, its pinyin under it — in a grid that fills the row; a tile is one large button, so a click anywhere on it taps the word. A tapped tile is red, carries a tick and reads 仍未會: not by colour alone. A Sheet already marked shows the same tiles, read-only, each with 已會 or 未會.
- **Delete.** 「刪除」 on a card of /marking, behind a confirm. It removes the Sheet, its items and its marking record; the 生字詞 keep the states the marking gave them (RULE-3 is not run backwards). Only the signed-in user's own Sheet is found (RULE-5).
- **The Sheet again.** A card of /marking links to the Sheet's preview, and the marking view carries the same link in its header — the preview already has 列印, so the Sheet can be looked at and printed again, corrected pinyin and hint included.

[ASSUMPTION: the coach's — the tile's size and the grid's minimum width (150px), the delete as a real delete (no undo, no recycle bin) and its confirm's wording.]

## Rules it keeps

RULE-3: nothing is marked or unmarked by a delete. RULE-5: every read and write is the signed-in user's own.

## Testing

Seams: none new (a grid and two server actions). Epic 2 issue 04 walks the three in a browser and reads the database after each step.
