# Exam Champion

Glossary for the family's Hong Kong primary-school study tool. Terms are used
verbatim in code, docs, and issues; the PRD's glossary section is their home
until this file exists — it exists now (2026-11-27). The kind, hint and user
lines and the changed List and Sheet lines come from the stage-2 PRD of
2026-11-27 (`docs/prd-exam-champion-stage-2/`), where they are tagged as the
coach's defaults until the owner's read.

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
The state of a 生字詞. New entries start not known; only marking changes it
after creation.
_Avoid_: mastered, learned, shaky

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

**user (用戶)**:
A parent who signed up with an email and a password. Owns one List and its
Sheets. The owner is the user who builds the app.
_Avoid_: account, family

**duplicate (重複)**:
A 生字詞 whose trimmed text already exists anywhere in the List, whatever its
年級; duplicates are skipped at entry, and moving between grades is an edit.
_Avoid_: repeat, conflict
