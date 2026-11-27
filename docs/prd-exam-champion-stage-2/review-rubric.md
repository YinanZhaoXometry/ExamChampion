# Rubric review: prd-exam-champion-stage-2.md

Reviewed 2026-11-27 against rubric-planning and guidance-planning, template prd
v1.1.0, the stage-2 memlog, the stage-1 PRD (status final) with its memlog, and
the brief with its memlog. Read-only review; this file is the only write.

## Verdict

The PRD is testable and honest that every design call in it is a coach default:
both owner quotations match the memlog character for character, all sixteen
logged assumptions are tagged where they land, every id resolves, and no
decision is put in the owner's mouth. It is not ready to build from as it
stands: the one default the stage turns on, a recall Sheet that prompts with
pinyin plus a hint, carries no tag and no memlog entry while stage-1 OQ-1 is
declared "answered", and RULE-4 forbids what FR-10 as written will print.

## The three fixes that matter most

1. **Keep OQ-1 open and tag the prompt default (H-1).** Stage 1, final and
   owner-accepted, gates the recall Sheet on OQ-1 ("Needed before the recall
   Sheet is built; blocks FR-6"), and the owner's own call for this stage
   reads as the recall Sheet waiting on OQ-1 and OQ-2. This PRD builds the
   recall Sheet first and closes both questions with defaults, and the one
   that names the prompt carries no tag. Add to FR-9 "[ASSUMPTION: the
   default answer to stage-1 OQ-1 and OQ-2: this child reads pinyin, and a
   hint tells homophones apart.]", log it in the memlog, and replace the last
   paragraph of Open questions with: "Stage-1 OQ-2 and OQ-7 take the defaults
   above until the owner accepts them. Stage-1 OQ-1 stays open, a fact only
   he knows: needed before the recall Sheet is built; blocks FR-8 to FR-11;
   until he answers, the build goes on the default in FR-9. Stage-1 OQ-3,
   OQ-4 and OQ-6 stay open there and block nothing here."
2. **Make FR-10 meet RULE-4 (T-1).** RULE-4 is absolute ("not in another
   item's hint"); FR-10 hides only "the 生字詞's own characters", so 學 with
   the hint 學校 prints "□校" and gives away the item 校. Fix: "On a recall
   Sheet the hint prints with the characters of every 生字詞 on it hidden",
   with Decisions bullet 3 and memlog P3 reworded to match.
3. **Name one actor (U-1).** "The owner" now means both the app's owner and
   any signed-in parent. Say "A user" in FR-8 to FR-11 and in UJ-2, as the
   glossary defines it; no words added.

## Findings by dimension

### 1. Decision-ready — adequate

One thesis (recall Sheet first, users second) and six Decisions that each
name what they beat. The first of them rests on H-1.

- **D-1, low.** UJ-2, "picks a Batch of not-known 生字詞 as before". This is
  stage-1 FR-4, so it is coherent and it is not a fix. It does mean that a
  生字詞 marked known on a copy Sheet can never be picked for a recall Sheet,
  which rules out copy first and recall later. He accepted FR-4 before a
  recall Sheet was in view. One question at his read, no line in the document.

### 2. Earned — adequate

No persona, no boilerplate, nothing invented: every section traces to his two
sentences, a logged assumption or the app as merged.

- **E-1, low.** About 100 words repeat a line already made. RULE-5 and FR-14
  say the same in the same words ("Every 生字詞, hint and Sheet belongs
  to…"): keep the rule and its tag, and leave FR-14 the checkable half ("A
  user sees and changes only their own 生字詞, hints and Sheets; no route
  reaches another user's"). Non-goals' "A copy Sheet prints as it does now"
  is the Change boundary's "Must not change" line; "No sign-in by Google or
  another provider, no child profiles under one user" repeats FR-12's tag
  and the Users tag; Vision ¶2's last sentence restates UJ-3; the Decisions
  preamble repeats Document purpose ¶2.

### 3. Testable — adequate

Each FR carries one checkable result and no vague adjective. One rule is not
met by any FR.

- **T-1, high.** RULE-4, "not in another item's hint", against FR-10, "the
  hint prints with the 生字詞's own characters hidden". The glossary's example
  hint is "a word it belongs in", and a lesson's words join characters from
  the same list, so the case is ordinary: 學 with the hint 學校 prints "□校"
  and with it the answer to the item 校. The child copies, nobody sees it on
  paper, and SM-2 does not catch it because he could attempt the item. Fix:
  fix 2 above. What is left when a hint hides to nothing is an edge the epic
  meets.
- **T-2, low.** Two adjectives without a bound. Glossary, "a short text":
  drop "short" and let the epic set a length. SM-2, "on the first recall
  Sheets used": no count, where SM-1 names "the next 默書 or exam". Fix: "on
  the first recall Sheet used".

### 4. Honest scope — thin

Non-goals are explicit, and OQ-8 and OQ-9 each name their owner, when they
are needed and what they block. The tagging fails at the one default the
stage turns on.

- **H-1, high.** Open questions, "Stage-1 OQ-1, OQ-2 and OQ-7 are answered by
  the defaults above"; FR-9, "the pinyin for each 生字詞 … and its hint when
  it has one"; Vision ¶1, "told which one by its pinyin and … by a hint";
  Decisions bullet 1. Three faults, one root.
  - The prompt design is the coach's default, but FR-9, Vision ¶1 and the
    glossary's "hint" carry no tag, and no memlog entry owns it: P2 to P4
    cover where the hint lives and how it prints, not that pinyin is the
    prompt. Decisions says each default is "tagged where it lands above";
    this one is not.
  - It replaces a prompt the owner did accept. The brief has the recall sheet
    "gives only the pinyin … (owner, 2026-11-25)", its memlog records "the
    prompt on the recall sheet is the pinyin, as the owner accepted that
    item", and so does the stage-1 glossary. Decisions bullet 1 names pinyin
    alone as beaten, not as his.
  - OQ-1 is a fact only he knows (can this child read pinyin), so a default
    cannot answer it. Stage 1 gates the recall Sheet on it, and MVP scope
    builds the recall Sheet first. His quoted call for this stage, "等 OQ-1
    拼音、OQ-2 同音字提示", reads the same way.

  Fix: fix 1 above, and in Decisions bullet 1, "It beat pinyin alone, which
  the brief had him accept and which cannot say which character…". This is
  not the HIGH case of a claim put in his mouth: nothing here is attributed
  to him.
- **H-2, low.** Non-goals bullet 1, "(owner, 2026-11-25)", covers three
  groups. Stage 1 records the third ("no sound or speech … preloaded
  character list") as "(accepted by the owner, 2026-11-25)": the coach's A5,
  accepted with 都对 and never said by him. Data and compliance cites the same
  item correctly. Not the HIGH case, since the stage-1 memlog holds his
  acceptance. Fix: split the citation as stage 1 has it.
- **H-3, low.** Six coach lines with no tag and no memlog entry of their own:
  RULE-6 ("stored only as a hash"), FR-13, OQ-9's "the owner does it by
  hand", Non-goals' "there is no third kind of Sheet", FR-10's "from the List
  or from a recall Sheet's preview", and Vision ¶1's "A 默書 and an exam give
  no model". None is attributed to him and none changes a decision. Fix: tag
  RULE-6, the one requirement among them; name the others in the entries that
  already hold them (P1, P9, P11).
- **H-4, low.** The title's "one user per List" and Vision ¶2's last
  sentence state P7 as settled, and a title cannot carry a tag. Fix: end the
  title "and more than one user", or leave it and change it if he vetoes.
- **H-5, low (memlog).** The optional sections left out are not logged as
  settled out with their reasons. Stage 1 logged this, and Finalize step 7
  must report it. One memlog event, no change to the document.
- **Clean.** Citations audit: "继续做第二版：…" (owner, 2026-11-27) and
  "后面应该要支持多用户登录" (owner, 2026-11-25) are verbatim in the memlogs;
  "(accepted by the owner, 2026-11-25)" matches stage 1; all sixteen logged
  assumptions P1 to P16 are tagged where they land; Decisions and the success
  metrics say plainly that they are the coach's.

### 5. Usable downstream — adequate

- **U-1, medium.** Users and journeys, FR-8 to FR-11 and UJ-2 say "the
  owner". The glossary defines "user" for that role, and the document uses
  "the owner" elsewhere for the app's owner ("The owner was the only user
  until now", "only families the owner lets in", FR-15). After FR-12 to
  FR-15 the recall Sheet is every user's, but four FRs give it to the owner.
  Fix: fix 3 above.
- **U-2, medium.** Length. The body is 1,800 words by `wc -w` without the
  frontmatter and the table of contents, 201 of them inside the sixteen
  tags, against two pages, which the stage-1 review put at roughly 1,000 to
  1,100. E-1 gives back about 100 and fix 1 adds about 45. The rest, about
  600 words, is two parts in one document: two pages would cost a decision
  or one PRD per part. That is his call at these stakes, not a review fix.
- **U-3, low.** The repo's term authority disagrees with the PRD, and the PRD
  does not say so. `docs/GLOSSARY.md`, which the engineering skills read
  before they name a concept in an issue or a test, still has "a recall Sheet
  gives only the pinyin" and "Every 生字詞 the owner has entered", and bans
  "item" for 生字詞, which RULE-4 and SM-2 use four times. Fix: "生字詞" for
  "item"; one clause in Glossary, "docs/GLOSSARY.md takes these lines when
  the owner accepts them."
- **U-4, low.** UJ-2, "Realized by FR-7, FR-8, FR-9, FR-10 and FR-11": the
  picking beat is stage-1 FR-4, missing while its sibling FR-7 is listed.
  Fix: add FR-4.
- **U-5, low.** Detail that belongs below. Change boundary, "the header shows
  who is signed in and a way to sign out": which screen is the UX run's call.
  FR-15's tag, "by a one-time step": how is the epic's; that the data becomes
  his is the PRD's. Fix: cut both phrases.
- **Clean.** `check_ids.py` over both PRDs: nothing undefined, duplicate or
  withdrawn, and the table of contents matches the fourteen sections.

## Done when

| Done-when line | Verdict |
|---|---|
| Every FR can be checked at its altitude and traces to a journey or need | Pass: FR-8 to FR-11 trace to UJ-2 and FR-12 to FR-15 to UJ-3, each with one checkable result. One rule is met by no FR (T-1) |
| Every journey beat that needs the product has an FR | Pass (UJ-2's "Realized by" omits FR-4 for its picking beat, U-4) |
| Non-goals and out-of-scope items are explicit | Pass |
| Above hobby stakes, success metrics name counter-metrics | N/A — hobby stakes |
| The shape fits the product; hobby work stays light | Half: a capability spec with journeys downscaled, as in stage 1; 1,800 words against two pages (U-2) |
| The user remembers making every decision in it | Open, by his silence: no design decision in it is his yet, and the document says so. Met only at his read |
| Nothing was invented to fill a section | Pass: every section traces to his two sentences, a logged assumption or the app as merged; the untagged coach lines are H-3 |
