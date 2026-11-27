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

- [ ] a one-character 生字詞 with no hint shows 單字未有提示; a word never does
- [ ] the flag goes while the owner types a hint into it, before the field is left
- [ ] a hint that prints as nothing but □ shows 提示遮掉後沒有字 (e.g. 友誼 typed for 誼 on a Sheet that also asks for 友 → □□); rewriting it so that visible characters remain clears the flag
- [ ] 列印 stays available while flags are on the page, and the paper carries neither flag nor the reference label
- [ ] the reference label shows the 生字詞 in faint text, on screen only
- [ ] seams: needsHint (one character and an empty hint), isBlottedOut (nothing but □ and whitespace left)
- [ ] flags are text, not color alone, and read out in the block's reading order

## Comments
