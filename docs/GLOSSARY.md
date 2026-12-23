# Exam Champion

Glossary for the family's Hong Kong primary-school study tool. Terms are used
verbatim in code, docs, and issues; the PRD's glossary section is their home
until this file exists — it exists now (2026-11-27). The kind, hint and user
lines and the changed List and Sheet lines come from the stage-2 PRD of
2026-11-27 (`docs/prd-exam-champion-stage-2/`), where they are tagged as the
coach's defaults until the owner's read; 自由香港楷書's since 2026-12-23
(phase 16).

## Language

**生字詞**:
One character or word the child is learning; the unit of everything. Unique
in its user's List by its text alone.
_Avoid_: word, character, entry, item

**List (字庫)**:
Every 生字詞 a user has entered, each with its 年級, its state and its hint.
_Avoid_: bank, ledger, dictionary

**年級**:
The school grade a 生字詞 is filed under; the fixed set 小一…小六.
_Avoid_: level, class

**known / not known (已會 / 未會)**:
The state of a 生字詞. New entries start not known; marking changes it after
creation — and, since phase 11 (2026-12-06), so does the owner, by 標回未會
on the List. Not known is what either kind of Sheet picks; known is not the
end of the word: see review.
_Avoid_: mastered, learned, shaky

**review (複習)**:
The check a known 生字詞 comes back for on a 默寫 Sheet (phase 11). The
schedule — three days after it became 已會, then 7, 14 and 30 days after each
pass — is the coach's default of 2026-12-05, open to the owner's veto. A
passed review moves the word one step; a failed one (the owner taps it on the
Sheet, or sets it back by hand) makes it not known and the count starts over.
_Avoid_: test, revision, spaced repetition

**待複習 (due for review)**:
What a known 生字詞 shows as once its review is due: on the List's chip, and
as its own group on the 默寫 picker, ticked by default. Display only — the
state on the row is still known.
_Avoid_: pending, expired, due card

**穩固 (settled)**:
What a known 生字詞 shows as after it passed all four reviews; nothing more
is scheduled for it. Display only.
_Avoid_: mastered, permanent, done

**Batch**:
The 生字詞 picked for one Sheet.
_Avoid_: set, session

**Sheet**:
The PDF compiled from a Batch, printed for the child to write on. A copy
Sheet shows each 生字詞 to copy; a recall Sheet gives the pinyin and the hint,
if any, and never the 生字詞.
_Avoid_: worksheet, page

**kind (種類)**:
Which Sheet is made from a Batch: copy (抄寫) or recall (默寫). A Sheet has one
kind.
_Avoid_: type, mode

**hint (提示)**:
A text a user gives a 生字詞 so the child can tell which one its pinyin means,
such as a word it belongs in. Kept on the 生字詞; printed on recall Sheets
only, with every character the Sheet asks for hidden.
_Avoid_: clue, note, gloss

**corrected reading (拼音改正)**:
A pinyin line the owner typed over a Sheet's prompt. Kept on the Sheet item
and — since phase 11 — on the 生字詞 the way the hint is, so the next Sheet
carries it; an empty one means derive the reading again.
_Avoid_: override, custom pinyin

**user (用戶)**:
A parent who signed up, with an email and a password or — since the 數學
features came in, by the owner's decision of 2026-11-30 — through Google. Owns
one List and its Sheets. The owner is the user who builds the app.
_Avoid_: account, family

**一鍵選字 (quick pick)**:
The picker's one button (phase 12, the owner's request of 2026-12-06): it
ticks the saved number of not-known 生字詞, the first in the List's order —
and on a 默寫 Sheet the words due for review before them. The number is the
user's own setting, 一鍵選字數量, on 設定; its default of 15 and its range
5–30 are the coach's defaults of that day.
_Avoid_: auto-select, select all, batch pick

**查字 (lookup)**:
The character lookup screen (phase 13, the owner's request of 2026-12-22):
the owner types one or more characters, taps 查詢, and each Chinese
character comes back in the order typed as a model character — large, bold,
in a 田字格 in 自由香港楷書 (the system Kai until phase 16, 2026-12-23) — for
the child to see how it is written. A lookup displays and looks nothing up:
no pinyin over the glyph, no meaning, no stroke order. Since phase 14 a
character typed in Simplified shows in its Traditional form (繁體), and one
typed in both scripts shows once.
_Avoid_: dictionary, search, 查詢生字

**自由香港楷書 (Free HK Kai)**:
The font of the model character (phase 16, the owner's order of 2026-12-23:
「你帮我把字体改一下，改成我上面说的这个支持香港字形的字体」): the
open-source Kai released under CC BY 4.0 by 自由香港字型 (4700字 V1.02,
2017), whose glyphs follow 《常用字字形表(2007年重排本)》 — the Hong Kong
forms, where the system Kai (Kaiti TC, DFKai-SB) follows Taiwan's; 趙 was
the owner's example. Bundled by `scripts/build-free-hk-kai.py` as WOFF2
slices, each with the `unicode-range` of exactly its code points, so a page
fetches only what it shows; 4,819 Han characters, one weight (查字's bold is
the browser's synthetic one); a character the font lacks falls to the system
Kai. It answers stage-1 PRD OQ-4.
_Avoid_: Kaiti, 楷体 (for this font), HK Kai (a different font's name), webfont

**繁體 (Traditional)**:
What the List holds and what the app shows of the user's text (phase 14, the
owner's standing rule of 2026-12-22: 「我加入字库的永远都是繁体字，以及展示给
用户的也是繁体字」). Text typed in Simplified is converted before it is stored
or shown — read as words, to the Hong Kong form (頭髮, 發展, 衞生, 麪條) — and
text already in Traditional is kept exactly as typed; `toTraditional`, in
the list domain, is the one converter. A 生字詞 typed in Simplified before
phase 14 stays as it was stored.
_Avoid_: 正體, 繁体 (in the app's own text), converted text

**自動加入字庫 (auto-add)**:
The 查字 screen's switch, on by default: every looked-up character the List
lacks becomes a 生字詞 of its own — one character, 未會, under 我的年級; one
the List already has is left as it is. Off, a lookup adds nothing and a
button under the results adds its new characters. The switch's place and
label are the coach's defaults of 2026-12-22.
_Avoid_: auto-save, bookmark, collect

**duplicate (重複)**:
A 生字詞 whose trimmed text already exists anywhere in the List, whatever its
年級; duplicates are skipped at entry, and moving between grades is an edit.
Decided on the Traditional text (phase 14): 聪明 is a duplicate of 聰明.
_Avoid_: repeat, conflict

### 數學 (the terms of Math Champion)

The vocabulary of the 數學 features, which came in from the owner's earlier
app Math Champion on 2026-11-30 (phase 6) together with its code. The lines
are that app's, verbatim from its `GLOSSARY.md`; its PRD
(`docs/math-champion/product/prd-math-champion/`) defines each one in full.
They sit beside the 語文 terms above and do not replace them: a **Sheet** is
語文's, a **Print Session** is 數學's.

#### Practice & Mastery

**Mother Question（母題）**:
An original math problem in the system registry, serving as the fundamental anchor for tracking practice history and mastery across all its generated variations.
_Avoid_: Base problem, parent item, template

**Variant（變式題）**:
An AI-generated math problem derived from a Mother Question using numeric substitution, isomorphic framing, or advanced extension; answering it counts toward the Mother Question's trajectory.
_Avoid_: Sub-question, clone, spin-off

**Traffic Lights（紅綠燈）**:
The chronological append-only sequence of green (correct) and red (incorrect) attempt outcomes recorded against a Mother Question across both screen self-reporting and paper grading.
_Avoid_: Score history, answer log, status dots

**Mastery（消滅）**:
The state achieved when a student answers a Mother Question (or its Variants) correctly for N consecutive attempts (configurable threshold, default 3); any wrong attempt resets the streak, while once-achieved Mastery is retained until thresholds change.
_Avoid_: Completion, graduation, pass

**Print Session（列印練習）**:
A paper worksheet grouping selected Mother Questions for offline solving and parent grading, where each graded item records a Traffic Light attempt against its Mother Question.
_Avoid_: Paper test, PDF batch, worksheet job

#### Curation & Guidance

**Study Book（學習本）**:
A student-curated collection of Mother Questions—analogous to a playlist—whose goal is achieving Mastery on every included Mother Question; removing a question from a Study Book preserves its Traffic Lights and Mastery history.
_Avoid_: Notebook, folder, error book, deck

**Question Extraction（識題提取）**:
The human-in-the-loop intake flow where uploaded images are parsed into candidate Mother Questions with answers, solutions, and suggested tags, entering a Study Book only upon explicit confirmation.
_Avoid_: OCR import, auto-ingest

**Question Bank（題庫）**:
The shared catalog of active public Mother Questions (official and community-shared), organized by Hong Kong grade and topic tags and rated via community up/down votes.
_Avoid_: Problem pool, repository, library

**Exam Goal（考試目標）**:
A target competition or school exam with a target date and optional focus topic tags; the single active ("recent") Exam Goal drives countdown tracking and topic prioritization.
_Avoid_: Milestone, study plan, target

**Recommendation Snapshot（推薦快照）**:
A student's materialized ranked shortlist of unmastered Mother Questions matching their grade and active Exam Goal topics, ordered by mastery priority and personalized with brief rationales.
_Avoid_: Feed, suggestion cache

**Learning Transition（學習狀態變更）**:
Any student action that advances or reshapes learning state—recording an attempt, grading a Print Session item, updating grade or Mastery threshold, changing Study Book membership, or modifying Exam Goals—along with its resulting Mastery and Recommendation Snapshot updates.
_Avoid_: Post-mutation hook, route wrapper, side-effect handler

## The shell

The terms of the page shell every signed-in screen wears (phase 7, 2026-12-01;
the contract is `docs/initiative-exam-champion-stage-3/tickets/epic-app-shell/ux-app-shell/EXPERIENCE.md`).

**Subject (科目)**:
One of the app's two halves, 語文 or 數學. Each has its own screens and a first
screen: the 字庫 for 語文, the 數學 home for 數學.
_Avoid_: module, section, app (each subject is not an app of its own)

**Page shell**:
The chrome of every signed-in screen: the header bar — the screen's name, the
screen's own actions, the subject switch and the user corner — over the
subject nav. Not printed; two rows under 768px.
_Avoid_: layout, navbar, header component

**Subject switch (科目切換)**:
The two pills, 語文 then 數學, in the bar. Each goes to its subject's first
screen, never to the last one visited.
_Avoid_: tab, toggle, language switch

**Subject nav (科目導覽)**:
The row under the bar that names the screens of the subject on screen, in
working order. A child screen marks its parent's item.
_Avoid_: menu, breadcrumb, tab bar
