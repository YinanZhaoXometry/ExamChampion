# Spec: 查字 — the character lookup (Phase 13, Epic 1)

The owner's request of 2026-12-22, verbatim:

> 关于这个项目我希望增加一个专门用于这个语文文字查询的前端。里面最好
> 不要有太复杂的 UI 界面，就是一个输入框：你可以输入一个或者多个文字，
> 点击查询。它会依次查询，把查询到的结果依次列在下面，用大字、方格里的
> 粗体字显示。这个的目的是为了告诉孩子这个字是怎么写的。
>
> 同时查询完以后我希望提供一个设置功能，可以默认将这个字加入到我的
> 语文生词本里

Two things, in the owner's order: a screen that shows how a character is
written, and a setting that files what was looked up into the List.

## What the code has today (read 2026-12-22)

- No screen looks a character up. A character reaches the List only by the
  字庫's two dialogs (one at a time, or pasted as a block), and the only
  model character on screen is the 抄寫 Sheet's 示範行: a 14mm 田字格 in
  system Kai (`.kai-char`: Kaiti TC, BiauKai, DFKai-SB, serif; OQ-4 open).
- The List is per user (`shengzi`, the text unique within a user's List);
  `user_settings` holds 我的年級 and 一鍵選字數量, each with a writer of
  its own outside the Learning Transition.
- The stage-1 PRD's RULE-1 keeps the child off every screen, and its
  non-goals name "no stroke-order animation, no preloaded official character
  list" (accepted by the owner, 2026-11-25).

## Decisions

- **A lookup is a display, not a dictionary.** The owner types one or more
  characters and taps 查詢; each Chinese character of the input comes back
  in the order typed, as a model character: large, bold, inside a 田字格.
  The glyph is the device's own Kai — the same stack the Sheet prints with,
  at bold weight: a device whose Kai has a bold face uses it, any other gets
  the browser's synthetic bold (what Chrome does with Kaiti TC on this Mac,
  whose Bold and Black faces it passes over at every weight). Nothing is
  looked up in a table: no preloaded list, no stroke order, no meaning — the
  non-goals stand, and the owner's line says what the result is.
- **No pinyin above the glyph.** [ASSUMPTION: the coach's. The Sheet puts a
  syllable over each box, so the lookup could; it does not, because
  pinyin-pro reads a character on its own by frequency — 了 liǎo, 乾 qián,
  還 huán — and a wrong reading on a teaching screen is worse than none.]
- **One screen, `/lookup`, under 語文** in the sidebar after 字庫, labelled
  查字. It wears the page shell like every signed-in screen; its content is
  the input, 查詢, the setting and the results.
- **What counts as a character.** A Han ideograph (U+3400–U+4DBF,
  U+4E00–U+9FFF, U+F900–U+FAFF, U+20000–U+323AF): radicals, punctuation,
  letters and digits are skipped and named in one line under the results.
  A character typed twice shows once, at its first place. [ASSUMPTION: the
  coach's, with the cap of 50 characters per lookup, past which the screen
  asks for fewer.]
- **自動加入字庫, on by default.** The setting is the user's own,
  `user_settings.lookup_auto_add` (migration 0012), default true — the
  owner's 「默认」. Its switch sits on the 查字 screen under the input, saved
  the moment it is flipped. [ASSUMPTION: the coach's — the switch's place
  (the lookup screen, not 設定) and the label.]
- **What the add does.** Each looked-up character that is not yet a 生字詞
  of its own becomes one: a one-character 生字詞, 未會 (RULE-3's default),
  filed under 我的年級 — under the old default 小三 when no primary grade
  is set, as the 字庫's dialogs do. A character already in the List is left
  exactly as it is: its state, its grade and its hint. With the setting off
  the lookup adds nothing, and one button under the results offers to add
  the lookup's new characters. [ASSUMPTION: the coach's — a character that
  is only part of a longer 生字詞 (聰 of 聰明) still becomes a 生字詞 of its
  own, since it is the character the child is to write.]

[ASSUMPTION: everything under Decisions is the coach's reading of the two
paragraphs above, stated to the owner with the built screen and open to
their veto. The owner's own words are the block quote.]

## Rules it keeps and one it widens

RULE-3 (a new 生字詞 is 未會; the lookup marks nothing), RULE-5 (the lookup,
the add and the setting are the signed-in user's own; a signed-out action
answers `unauthorized`), RULE-2 (every string on the screen is Traditional
Chinese). RULE-1 — the child never looks at a screen — gains one exception
by this request: the child looks at 查字's model characters, at the parent's
side; the child still has no login and no practice on a screen.

## Testing

Seam: `src/features/lookup/lookup.ts` (what a lookup takes as characters,
in what order, what it skips, which characters are new to a List), pure,
tested in node. The shell's model (`shell-model.ts`) names the new screen
and its nav item. What they miss: the screen, the migration and the add,
which issue 04 checks in a browser against the local database.
