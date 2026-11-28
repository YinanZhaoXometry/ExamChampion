# 04: Ownership — a user on every 生字詞 and Sheet, nothing reachable across

**What to build:** a 生字詞 and a Sheet each belong to the user who made them. One migration adds the user column to both tables, moves the 生字詞's uniqueness to the user and the text, and leaves the columns nullable until the owner's claim. Every write sets the user from the session; every read filters by it. A row without a user belongs to nobody: invisible and unchangeable. Another user's Sheet or 生字詞 id reads as not found on every screen and is refused by every action, without ever saying whose it is. Two users may each have the same 生字詞. Marking, hints, pinyin edits, the recall Sheet and its flags all keep working, inside the signed-in user's data.

Spec: [spec.md](../spec.md) (Implementation Decisions: ownership columns, uniqueness, marking matches by user and text, an id that is not the user's) · IDs: R3; RULE-5.

**Blocked by:** 03-guard-and-corner.

**Status:** ready-for-agent

- [x] one migration adds `user_id` to the 生字詞 and Sheet tables, replaces the unique index on the text with one on the user and the text, and changes nothing else
- [x] a 生字詞 added, pasted or edited carries the signed-in user; a duplicate is refused only within that user's List; two users can each add 聰明
- [x] a Sheet created from the picker carries the signed-in user; its pinyin edits, its hints and its marking touch only that user's data
- [x] a second account sees an empty List, an empty picker and no Sheet in /marking while the first account's data exists
- [x] signed in as one user, the other's `/print/[id]` and `/marking/[id]` show the not-found state; the other's 生字詞 id in edit, remove and hint saves is refused and changes nothing
- [x] marking a recall Sheet still flips states per RULE-3 for its own user; its printed hints and flags read as in phase 4
- [x] a row without a user is shown to nobody and changed by nothing until the claim (issue 05)
- [x] the existing pure seams (planSession, validateHint, printedHint, the list's entry logic) pass unchanged

## Comments


- 2026-11-27, done by the agent session. One migration (0005) adds `user_id` to the 生字詞 and Sheet tables, nullable, and replaces the unique index on the text with one on the user and the text; no row changes. Every query and action of both domains takes the signed-in user: one helper, `ownedRow`, narrows a row by id and user. Verified in headless Chrome with two accounts: a fresh account B sees an empty List, nothing to pick and no Sheets while A's rows and the owner-less rows exist; B adds 聰明, which A also has, and B's own duplicate is refused; B makes a recall Sheet (printed hint □□人) and marks it, which flips only B's 聰明. A's Sheet address reads not found for B on both screens. For the actions, which a screen can only call with its own ids, B's real calls were captured from the network and replayed with A's ids under B's session: remove, edit, save hint, save pinyin and complete marking each answer `not_found`; creating a Sheet from A's picked id answers `empty`. A's row, hint, state, Sheet status and pinyin were compared before and after and are identical; the owner-less rows are untouched. The dev seeds now hang their rows on the dev account (`scripts/dev-user.ts`), since a row without a user is nobody's.
