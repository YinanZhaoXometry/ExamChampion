# Rubric review: brief-exam-champion.md

Reviewed 2026-11-25 against `rubric-planning.md`, the merged template (v1.1.0) and `.memlog.md`, at hobby or personal stakes. Every fix below is a swap or a cut; none needs the document to grow.

## Verdict

The brief does its main job: the Executive summary stands alone, the first-stage boundary is in the owner's own words, and the three deferred topics are parked correctly. It is not ready to hand to the PRD as written, because two statements cited to the owner are not in the memlog (a pinyin-only recall sheet, building on math-champion), one quotation cannot be checked, and at 1,127 body words it runs past two pages.

## The three fixes that matter most

1. **Take the pinyin out of the recall sheet.** In the Solution and the Executive summary, write "only a prompt" where the text says "only the pinyin". The owner agreed to "a sheet with only the prompt"; what the prompt is stays in Open question 3.
2. **Make every "(owner, date)" citation match the memlog.** The Problem quotation is not held word for word. The math-champion sentence is A6, an assumption the owner has not accepted. "It is a personal tool" in the Executive summary is A3, tagged in Who it serves and untagged in the summary.
3. **Make "What makes it different" survive "I already use 默書啦喂".** Say in one sentence that printing is shared, so the tagged assumption is the only claimed difference. Pay for it with the cuts under Usable downstream, which bring the body under two pages.

## Ratings

| Dimension | Rating | Reason |
|---|---|---|
| Decision-ready | adequate | One thesis, and the decisions are the owner's, except the reuse of math-champion. |
| Earned | adequate | No personas, metrics or moat. The difference section leans on a property the named rival shares. |
| Testable | thin | One criterion of three can be checked; the owner has named no bar. |
| Honest scope | thin | Non-goals and open questions are right; four inferences are untagged, two of them cited to the owner. |
| Usable downstream | thin | Cross-references resolve, but the body is over length and uses two words for the unit and two for the state. |

## Findings by dimension

### 1. Decision-ready: adequate

No finding. The thesis is clear (print a sheet, the child writes on paper, the owner marks it) and every decision but one is the owner's. That one is the math-champion sentence, listed under Honest scope.

### 2. Earned: adequate

- **Medium. What makes it different, "the practice itself is pen on paper (owner, 2026-11-25)".** The Done-when line is not met. 默書啦喂 also makes printable practice sheets and filters to 未掌握 (Open questions, 1), so pen on paper is not what sets this apart. The only difference left is the tagged assumption, which the owner has not accepted. A reader of this section alone takes "no screen" as the advantage. Deferring the comparison was the owner's call and is right at these stakes; the section only needs to stop claiming the shared part. Fix: replace the second sentence with "Printing is not by itself the difference: 默書啦喂 prints sheets too (Open questions, 1). The owner picks the batch, prints the sheet and marks the result (owner, 2026-11-25)." That is about 7 words more, paid for under Usable downstream.
- **Low. Open question 4, "whose forms differ from Taiwan's (兑, 裏 rather than 兌, 裡), and the OpenCC conversion `t2hk` does not reproduce the school list".** The memlog marks the Taiwan forms LIKELY, not verified, and the entry names no source. The memlog also sets the building blocks aside for the architecture stage, so OpenCC is below this document's level. Fix: "The reference for Hong Kong schools is 《常用字字形表》 (per the EDB 字詞表 lookup), whose forms differ from Taiwan's." About 20 words shorter.
- **Low. Problem and Open questions: how the child practises today is missing.** The template's Problem comment asks "how they cope today", and "What makes it different" asks why this over doing nothing. The memlog shows the coach put this twice on 2026-11-25 and the owner did not answer; the document does not say it is unknown. Fix: no new question to the owner. Add it to Open question 1, where the alternatives already sit: "including how the child practises at home now, which the owner has not said".

### 3. Testable: thin

- **Medium. Success criteria, "A character marked still not known appears again on a later sheet until it is marked known. Checked in the app."** The owner's words are that such a character "can be picked", and the owner picks the batch. The criterion turns that into a guaranteed appearance, and it restates the flow, so it passes as soon as the flow is built. It is a build check for the level below, not a sign that the product is working. Fix: delete it. The bar (criterion 1) and the stop rule (criterion 3) are enough. 22 words shorter.
- **Low. Open question 2, "No bar or stop rule has been named."** It reads against the section it points to, which proposes both. Fix: "The owner has named no bar or stop rule; the criteria there are the coach's, not accepted."
- **Low. Executive summary, "picks a batch, about 20"; Solution, "a batch, about 20: a few characters or any batch of them (owner, 2026-11-25)".** "For example 20" was the owner's example on 2026-11-24. On 2026-11-25 the owner said "a few characters or any batch". "About 20" reads as a size, and the citation gives only the later date. Fix: "picks a batch, of a few characters or more (the owner's example is 20)", with both dates.

Criterion 1 can only be checked on the 生字詞 that appear on the school paper. That is acceptable at these stakes, and the tag already says the owner has not accepted it. No fix.

### 4. Honest scope: thin

Non-goals and open questions are right. The child-on-screen non-goal is the owner's own, the rest of the out-list is tagged, and each open question carries a revisit condition. The three the owner deferred are correct handling at these stakes. The tagging misses follow.

- **High. Problem, the quoted "always has some new chinese he does not know, therefore, he lost points in this final exam" (owner, 2026-11-24).** The memlog holds this as reported speech: "keeps meeting new Chinese characters he does not know, and lost points in this final exam". "Always" and "therefore" are not in the record, and no entry holds the sentence word for word. The template forbids an invented quote. Fix: if the owner's original sentence is to hand, log it in the memlog as a fact by user of 2026-11-24. Otherwise quote only the part the record holds, as the Executive summary already does: The owner's child keeps meeting new 生字詞 he does not know, and "lost points in this final exam" (owner, 2026-11-24).
- **High. Solution, "one that gives only the pinyin and has the child write from memory (owner, 2026-11-25)"; Executive summary, "or gives only the pinyin so the child writes from memory".** The memlog's decision entry reads "a sheet with only the prompt so the child writes from memory", and its open assumption says "What prompts the recall (pinyin, a word, a sentence) is not known yet". The owner agreed to A and B as the coach framed them; nobody has chosen pinyin. Open question 3 asks whether pinyin alone is usable, so the document asserts in the Solution what it lists as open two sections later. Scope ("write from memory") does not hold it. Fix: "only a prompt" in both places.
- **High. Scope, "the owner wants this built on what math-champion already has for its print mode: batch selection, a printed session, and marking that feeds each item's mastery (owner, 2026-11-24 and 2026-11-25)".** The owner said "look at math-champion, the sibling repo, for things to learn, to avoid reinventing the wheel from zero" (2026-11-24) and "就用那个打印模式" (2026-11-25). "Build on what math-champion already has" is the second half of A6, an assumption the owner has not accepted; the tag in front covers only its first half. Fix: put the whole of A6 inside one tag and cite only the two statements: "[ASSUMPTION: 那个打印模式 is the print mode of math-champion, so this reuses its batch selection, printed session and marking.] The owner asked to learn from math-champion to avoid reinventing the wheel (owner, 2026-11-24) and to practise with 那个打印模式 (owner, 2026-11-25)." 11 words shorter.
- **Medium. Executive summary, "It is a personal tool. One parent runs it and marks the results; one child practises on paper."** This is A3, tagged in Who it serves and untagged here. The memlog says the owner has not accepted A3, and the owner's words for the sheet choice were "让用户选择", so "only the owner" is not settled. Fix: delete "It is a personal tool." The next sentence already says who runs it and who practises.
- **Low. Who it serves, "The only user of the app is the owner, the parent of the child."** The sentence states A3 as fact under an owner citation, one line above its own tag. Fix: drop "The only user of the app is" and keep the tag. "The owner, the child's parent, enters the 生字詞, picks the batches, prints the sheets and marks the results (owner, 2026-11-24 and 2026-11-25). [ASSUMPTION: nobody else uses the app.]" The next paragraph already says the child never uses the app.
- **Low. Problem, "a pupil at a Hong Kong primary school".** The memlog lists the school context as unknown. The owner confirmed the grade (Primary 3), not the school. Fix: "The owner's child, now in Primary 3,".
- **Low. Open question 3, "Whether pinyin alone is a usable prompt for this child".** The memlog says the answer depends on the school's mode (普教中 or 粵教中), which nobody has asked the owner. Fix: swap the curriculum clause for the fact that would close it: "Depends on whether the school teaches Chinese in Putonghua or Cantonese (普教中 or 粵教中), which the owner has not said; Hanyu Pinyin belongs to the separate Putonghua subject (普通話科課程指引, 2017)."

### 5. Usable downstream: thin

Cross-references resolve: "(Open questions, 2)" points to the success bar, and the section names in Open questions match the headings.

- **Medium. Length.** 1,127 body words (`wc -w` on lines 32 to 171, after the table of contents; 1,288 for the whole file). At 450 to 500 words a page that is about two and a half pages, so the body is over by roughly 130 to 230 words. The same flow is told three times (Executive summary, Solution, Scope). Cut first:
  1. The Scope list under "In the first version:", 78 words that repeat the Solution bullet for bullet. One sentence keeps what it alone adds: "The first version is the Solution above and nothing else: one subject, Chinese Language, and within it only remembering 生字詞 (owner, 2026-11-25); Traditional Chinese throughout (owner, 2026-11-24)." 51 words shorter.
  2. The Vision's second sentence, "On 2026-11-25 the owner confirmed this and asked to keep it: ...", which narrates the session. Cite instead: "(owner, 2026-11-24; confirmed 2026-11-25)". 24 words shorter.
  3. Success criterion 2 (above). 22 words shorter.
  4. The OpenCC clause and the Taiwan pair in Open question 4 (above). 12 words shorter.

  About 110 words in all, to roughly 1,020. The fixes that add a few words (about 25, all under Earned and Honest scope) bring it back to about 1,030. If the view still runs past two pages, cut next: Scope's "Other subjects" line, 12 words that the replacement sentence and the Vision already say.
- **Medium. Terms: one word for the thing on the sheet.** Location: Executive summary, "生字詞, the new characters he keeps meeting"; Solution, "The owner keeps every new character in one place"; Scope, "One list of characters"; Success criteria, "loses no marks on a character already marked known". The body says "character" or "characters" 21 times, 生字詞 7 times and "item" twice. A1 says 生字詞 covers words as well, so every line that counts characters already assumes the opposite of the tag. Fix: use 生字詞 where the text counts, batches or marks them ("each 生字詞 on the sheet", "one list of 生字詞"), and keep "character" only where one written character is meant (the sheet that "shows each character to copy"). Gloss it as "new characters and words" only where A1's tag sits.
- **Medium. Terms: one pair of states.** Location: Executive summary, "from the characters not yet mastered" beside "marks the characters still not known. The rest count as known"; Solution, "has not yet been practised to mastery" and "keeps the shaky ones coming back"; Scope, "characters not yet mastered"; Table of Contents, "shaky characters returning". Known and mastered are used as one state without saying so, and "shaky" is a third word. "Keeps the shaky ones coming back" also states as automatic what the owner said as possible ("it can be picked"). Fix: the owner's marking words are the state names, known and still not known. Write "not yet marked known" for "not yet mastered", "can be picked again until known" for "keeps the shaky ones coming back until they are known", and "still not known" for "shaky".
- **Low. Terms: smaller.** "The user chooses" (Solution) where every other line says the owner. "First version" (Scope) beside "first stage" (Executive summary, Problem, Vision). "Chinese Language" (Scope), "语文 (Chinese Language)" (Scope, Vision) and "Hong Kong primary-school Chinese" (Executive summary). 默書 (Success criteria, Open questions) is the only Chinese term without a gloss. Fix: "the owner chooses"; "first stage" in Scope's two lead-ins; 语文 (Chinese Language) at first use in each section; "默書 (school dictation)" at first use.
- **Low. Table of Contents, "success bar, existing apps, pinyin, glyph forms".** The list runs existing apps, success bar, pinyin, glyph forms; the line does not follow the order of the list. Fix: swap the first two.
- **Low. Tags carry no id.** Location: all six "[ASSUMPTION: ...]" tags. The memlog and the owner walkthrough call these A1 to A6; the document does not, so an answer such as "A4 b: no" cannot be matched to its line. Fix: "[ASSUMPTION A4: ...]" and so on, one word each. At polish the guidance has them move to a closing "## Assumptions" list, one line each naming its id.

## Done when (template)

| Template line | Result |
|---|---|
| Overall: a reader of only the Executive summary can say what this is, who it is for and why it matters now | Met. It also says two things the sections hold only as open: the pinyin-only prompt and "personal tool". |
| Executive summary: two or three paragraphs, saying nothing the sections do not hold | Three paragraphs. Fails on the same two statements. |
| Problem: someone named, and what it costs | Met: the child, marks lost in the final exam. How the child copes today is neither stated nor recorded as unknown. |
| Solution: each part answers a part of the problem | Met: the list grouped by 年級 answers "keeps meeting new ones"; batch, sheet, paper and marking answer the practising and the return. The recall sheet rests on Open question 3. |
| What makes it different: survives "I already use something for that" | Not met as written. |
| Who it serves: the user could find that person | Met: the owner and the child in Primary 3. |
| Success criteria: each could be checked | Criterion 1 can. Criterion 2 is a build check. Criterion 3 has no number. All three are tagged as the coach's. |
| Scope: a boundary the user would hold | Met, apart from the math-champion sentence. |
| The ask: only when the brief pitches a sponsor | Correctly left out. |
| Vision: optional, grounded | Met and confirmed by the owner. The second sentence narrates the session. |

Between sections: Scope and Open question 3 do not hold the Solution's pinyin-only sheet; Open question 1 undercuts the difference section; Open question 2 reads against the Success criteria. Who it serves and the Vision do not contradict each other (one family, many subjects).

## Coach triage (2026-11-25)

Handled against the owner's messages word for word, which the memlog had only paraphrased.

- **Fixed in the document:** finding 3 (the math-champion sentence cites only what the owner said; the reuse sits under assumption A6); finding 4 ("It is a personal tool" removed and folded into A3); finding 5 (printing said to be shared with 默書啦喂); finding 6 (length: the Scope list, the second Vision sentence, criterion 2 and the Open question 4 detail cut); findings 7 and 8 (one unit, 生字詞; one pair of states, known and still not known; criterion 2 deleted as a build check); the low findings on the school claim for the child, "about 20", Open questions 1 to 3, "first stage" and the table of contents order.
- **Record corrected, document unchanged:** findings 1 and 2. The memlog now holds the owner's sentences verbatim. The recall sheet was put to the owner as "只有提示（拼音）" and the owner answered "AB应该都支持，让用户选择", so the pinyin prompt is the owner's accepted item; whether it is usable for this child stays in Open question 3.
- **Deferred, none a blocker:** A1 to A6 and the four open questions, each with a revisit condition.
