# Spec: the List is Traditional (Phase 14, Epic 1)

The owner's words of 2026-12-22, verbatim:

> 现在有个问题是：我希望即使我查字的时候输入的是简体，但最终查询到的应该是
> 对应的繁体字。始终记住，我加入字库的永远都是繁体字，以及展示给用户的也是
> 繁体字

Two things: 查字 must answer a Simplified character with its Traditional
form, and — 「始终记住」 — a standing rule: what enters the List, and what
the user is shown, is always Traditional.

## What the code did (read 2026-12-22)

- Every text a user typed went in as typed: 查字's input, the 字庫's 新增生字詞,
  批量貼上 and 編輯, and a hint from the 字庫 or from the Sheet's preview. A
  Simplified character showed as Simplified and, with 自動加入字庫, was filed
  into the List as Simplified.
- Nothing in the repo converted between the scripts. Stage-1 PRD RULE-2
  ("all text the app shows and prints is Traditional Chinese") was written
  for the app's own strings, and said nothing about what a user types.

## Decisions

- **One converter, in the list domain** (`src/features/list/traditional.ts`,
  `toTraditional`): OpenCC (`opencc-js`, the JavaScript port of Open Chinese
  Convert), Simplified to the Hong Kong form, words read as words. Every
  text that becomes a 生字詞's text or hint, and every character 查字 shows,
  goes through it before it is stored or shown: 查字's input; 新增生字詞,
  批量貼上 and 編輯 on the 字庫; the hint from the 字庫 and from the preview.
- **Traditional is kept exactly as typed.** A character that is Traditional
  only (媽, 長, 裡, 著 — one the reverse conversion has a Simplified form for)
  vouches for the text it is in, which is then not converted at all: 衛生
  stays 衛生 rather than the standard 衞生, 溫習 keeps its 溫, 長征 its 征,
  東涌 its 涌, and the owner's own forms (裡 or 裏, 著 or 着, 線, 麵) are
  rewritten to nobody's standard. The one exception is a text that also has
  a character converting on its own — Simplified was typed next to
  Traditional — where every Traditional character stays and the rest
  converts: 爱媽 → 愛媽, 听媽媽 → 聽媽媽.
- **Words are read as words.** The conversion is phrase-aware, so a
  Simplified character with several Traditional forms takes the right one in
  context: 头发 → 頭髮 and 发展 → 發展, 干净 → 乾淨 and 干部 → 幹部, 周末 →
  週末 and 周先生 stays, 皇后 stays. 查字 converts the whole typed text first
  and splits it after.
- **Duplicates are decided after the conversion.** 聪明 is a duplicate of a
  聰明 the List has; in 查字, 妈 and 媽 typed together show one 媽.
- **The dictionaries stay on the server.** The converter runs where the text
  is stored — the server actions and the pure seams they call — never in the
  browser: the dictionaries are about a megabyte. `parseTokens`, which the
  paste dialog's word count reads on the client, moved to `tokens.ts`; a
  test walks every client component's imports (through files that are not
  `"use server"`) to keep the converter out of them.
- **The preview shows what was stored, not what was typed** (issue 04, found
  in the walk): `updateShengziHint` returns the hint as stored, and the
  field, the printed-form note and the paper take it. Before, the paper
  printed the typed Simplified hint until the page was reloaded.

[ASSUMPTION: the coach's, open to the owner's veto — (1) The target for
Simplified input is OpenCC's Hong Kong standard form, the one HK school
textbooks print: 床 → 牀, 峰 → 峯, 群 → 羣, 卫 → 衞, 面条 → 麪條, 温 → 温. The
same forms follow for a Traditional word with a character that also converts
on its own: 床單 → 牀單, 群眾 → 羣眾, 山峰 → 山峯. (2) A character that is
both scripts' glyph is read as Simplified when OpenCC maps it — 后 → 後,
里 → 裏, 云 → 雲, 几 → 幾, 于 → 於, 丑 → 醜, 采 → 採 — since the owner types
Simplified; one of several Traditional forms on its own takes OpenCC's
choice: 发 → 發, 干 → 幹, 复 → 復. (3) A short list of characters that are
also Simplified glyphs but that Hong Kong writes as themselves is never
rewritten, alone or in a word: 岩 (攀岩, not 巖), 准 (准許), 斗 (北斗), 征
(長征), 涌 (東涌), 划 (划船), 游 (游泳), 杰, 朴, 涂, 范 (names), 伙 (伙記),
余 (我, the surname), 凶 (凶手), 虱, 雇 (解雇), 霉 (發霉), 郁 (濃郁), 辟
(复辟), 占 (占卜). One character added to or removed from `KEPT_AS_TYPED`
changes it. (4) Known limit: a Traditional word made only of characters that
are also Simplified, which OpenCC's phrases do not protect, is read as
Simplified — 于先生 → 於先生. (5) The rule reaches every 語文 write path, not
查字 alone, because the owner said 「加入字库的永远都是繁体字」.]

## What it does not touch

- **What is already stored.** A 生字詞 typed in Simplified before this phase
  stays as it is: a rewrite of stored words is the owner's to order, and a
  wrong one could collide with a Traditional word the List already has.
- **The pinyin the owner types over a Sheet's prompt.** It is not Chinese
  text.
- **The 數學 題庫.** Its questions are the admin's content, outside this
  request.
- **The input the user is typing in.** The box shows what was typed until the
  text is saved or looked up; what the app then shows is Traditional.

## Rules

RULE-2 (Traditional Chinese on screen and on paper), now of the user's text
too; RULE-3 and RULE-5 are untouched (the lookup and the dialogs mark
nothing and stay the signed-in user's own). RULE-8 is added to the stage-1
PRD: every 生字詞, hint and looked-up character is Traditional.

## Testing

Seams: `traditional.ts` (when it converts and when it leaves text alone; words
against single characters; mixed; idempotent), `entries.ts` and `lookup.ts`
(each write path converts, duplicates after conversion), and the
source-reading test that keeps the converter out of client components. What
they miss: the screens and the preview's hook, which issue 03 walked in a
browser with Simplified input — where issue 04 was found.
