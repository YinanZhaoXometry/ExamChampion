# Exam Champion

Glossary for the family's Hong Kong primary-school study tool. Terms are used
verbatim in code, docs, and issues; the PRD's glossary section is their home
until this file exists — it exists now (2026-11-27).

## Language

**生字詞**:
One character or word the child is learning; the unit of everything. Unique
across the List by its text alone.
_Avoid_: word, character, entry, item

**List (字庫)**:
Every 生字詞 the owner has entered, each with its 年級 and its state.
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
Sheet shows each 生字詞 to copy; a recall Sheet gives only the pinyin.
_Avoid_: worksheet, page

**duplicate (重複)**:
A 生字詞 whose trimmed text already exists anywhere in the List, whatever its
年級; duplicates are skipped at entry, and moving between grades is an edit.
_Avoid_: repeat, conflict
