# 04: Prompt flags — the 默寫 preview points out the prompts to fix

**What to build:** on the 默寫 preview, a single-character 生字詞 with no hint
carries 單字未有提示 (amber), and a hint whose printed form is nothing but □
carries 提示遮掉後沒有字 (red). Both follow the owner's typing and clear as
soon as a saved hint fixes them. Neither blocks printing; neither appears on
paper. Each block also shows the 生字詞 itself in faint text, on screen only,
so the owner knows which character a prompt is for.

Spec: [spec.md](../spec.md) (Implementation Decisions: block flags, live
preview, the owner's reference label) · UI:
[EXPERIENCE.md](../../../../docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/ux-recall-sheet/EXPERIENCE.md)
(Prompt flag, State Patterns) · IDs: R4; RULE-4.

**Blocked by:** 03-hint-edit.

**Status:** ready-for-agent

- [x] a one-character 生字詞 with no hint shows 單字未有提示; a word never does
- [x] the flag goes while the owner types a hint into it, before the field is left
- [x] a hint that prints as nothing but □ shows 提示遮掉後沒有字 (e.g. 友誼 typed for 誼 on a Sheet that also asks for 友 → □□); rewriting it so that visible characters remain clears the flag
- [x] 列印 stays available while flags are on the page, and the paper carries neither flag nor the reference label
- [x] the reference label shows the 生字詞 in faint text, on screen only
- [x] seams: needsHint (one character and an empty hint), isBlottedOut (nothing but □ and whitespace left)
- [x] flags are text, not color alone, and read out in the block's reading order

## Comments


- 2026-11-27, done by the agent session. Driven in headless Chrome on the seeded 默寫 Sheet: clearing 學's hint shows 單字未有提示 while the typing is still in the field; a hint of 學誼 prints □□ and shows 提示遮掉後沒有字; rewriting it to 情誼深厚 prints 情□深厚 and the flag goes. The 生字詞 sits in faint text at the block's right corner, screen only; both flags sit at the left corner of the pinyin line so they never move the block. The paper (headless Chrome → PDF) reads `xué / 情□深厚`, `yì / 友□` and nothing else. The preview also gained the 列印 button its UX spine (ux-sheet-print, Print toolbar) had specified and stage 1 never built: flags do not disable it. The red badge the dev overlay shows on /print/* is stage 1's uncached-data-during-prerender warning for the direct database read, not a new error.

- 2026-11-27, code review: a third flag, 未有拼音，請加提示, on a 默寫 block whose pinyin line would show nothing or a blank (pinyin-pro could not read the 生字詞). The flags now follow the hint input in the reading order, as the UX spine says. The predicate first called `isBlottedOut` is `isFullyHidden`: one verb, hidden, as the glossary has it.
