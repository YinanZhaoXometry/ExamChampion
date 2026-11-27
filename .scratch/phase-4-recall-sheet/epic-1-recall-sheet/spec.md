Status: ready-for-agent

# Phase 4 · Epic 1 — Write from memory: the recall Sheet (spec)

Sources: BMad epic
`docs/initiative-exam-champion-stage-2/tickets/epic-recall-sheet/epic-recall-sheet.md`
(R1 to R4, parent R1 to R4 → stage-2 PRD FR-8 to FR-11), its UX spines
`.../ux-recall-sheet/DESIGN.md` and `EXPERIENCE.md` (status final — the UI
and print contract), the stage-2 PRD (`docs/prd-exam-champion-stage-2/`,
RULE-4, Non-goals, Change boundary) and the stage-1 spines it deltas from.
The sheet domain (`src/features/sheet`) and the List's 單個錄入 dialog are
the existing code this phase changes.

The design calls of this spec are defaults: the owner called for the stage on
2026-11-27 and answered none of the questions put that day, so each decision
below is tagged "grilling default 2026-11-27" and is the owner's to veto.
Every one is recorded in the PRD (tagged) or the epic's Notes.

## Problem Statement

Stage 1's Sheet always shows the 生字詞 to copy. A 默書 and an exam give no
model: the child has to produce the characters from memory, and nothing the
owner prints practises that. One pinyin also matches many characters, so
"write what this pinyin says" does not say which one.

## Solution

The owner picks a Batch as before and chooses the kind of Sheet: 抄寫, which
prints as it does now, or 默寫. A 默寫 Sheet gives each 生字詞's pinyin and,
where it has one, its hint — a few words the owner typed once, kept on the
生字詞, printed with the asked characters blanked — above empty writing grids,
and never the characters themselves. Before printing, the preview shows each
prompt as the child will see it and flags the single characters that have no
hint. Marking is unchanged.

## User Stories

1. As a user, I want to choose 抄寫 or 默寫 before making a Sheet, so that one picker serves both kinds of practice. (R1)
2. As a user, I want 抄寫 selected by default, so that nothing changes in my usual flow until I choose otherwise. (R1)
3. As a user, I want the kind kept on the Sheet once made, so that reprinting it later prints the same kind. (R1)
4. As a user, I want a 默寫 Sheet to show each 生字詞's pinyin and empty writing grids, so that my child writes from memory. (R2)
5. As a user, I want the pinyin on a 默寫 Sheet correctable before printing, as on a 抄寫 Sheet, so that a wrong auto-fill never reaches paper. (R2)
6. As a user, I want to give a 生字詞 a hint, so that my child can tell which character a pinyin means. (R3)
7. As a user, I want to type a hint as the word or phrase it belongs in (學校 for 學), so that I do not have to think about blanks. (R3)
8. As a user, I want the Sheet to print the hint with the asked characters blanked (□校), so that the hint never gives the answer away. (R3, RULE-4)
9. As a user, I want a character blanked in a hint even when another 生字詞 on the same Sheet asks for it, so that one prompt never answers another. (R3, RULE-4)
10. As a user, I want a hint to stay on the 生字詞, so that I type it once and every later Sheet carries it. (R3)
11. As a user, I want to change or clear a hint, so that a bad hint does not outlive its usefulness. (R3)
12. As a user, I want to give a hint from the List's 單個錄入 dialog, so that I can prepare hints away from the Sheet. (R3)
13. As a user, I want to give a hint right on the 默寫 preview, so that a missing hint costs no trip to the List. (R3)
14. As a user, I want the preview to show what will print under a hint I typed (印出來會是：□校), so that I see the blanks before the paper does. (R3, R4)
15. As a user, I want the preview to flag a single character that has no hint (單字未有提示), so that an ambiguous prompt does not slip through. (R4)
16. As a user, I want a flag to be a nudge, not a block, so that I can print a prompt I know is clear. (R4)
17. As a user, I want a red flag when a hint blanks out entirely (提示遮掉後沒有字), so that an empty prompt never reaches paper unnoticed. (RULE-4)
18. As a user, I want to see, on my screen only, which 生字詞 a prompt is for, so that I know what hint to type for an ambiguous pinyin. (R4)
19. As a user, I want the 默寫 preview to show nothing a flag or a screen note would put on paper, so that the printed Sheet holds only pinyin, hints and grids. (RULE-4)
20. As a user, I want a 默寫 Sheet to mark exactly like a 抄寫 Sheet, so that marking stays one gesture per wrong word. (stage-1 FR-7, RULE-3)
21. As a user, I want the sessions list and the marking view to show each Sheet's kind, so that I can tell a copying Sheet from a writing one. (R1)
22. As a user, I want Sheets made before this stage to open and print as 抄寫, so that nothing I printed before changes. (R1)
23. As a user, I want a 抄寫 Sheet to look and print exactly as before, so that the new kind costs the old one nothing. (stage-2 PRD, Change boundary)
24. As a user, I want every word of the new screens in Traditional Chinese, so that it reads naturally. (RULE-2)

## Implementation Decisions

Each is a grilling default of 2026-11-27 unless it cites the PRD or a stage-1
decision.

- **Schema — kind.** `print_sessions` gains `kind`, a Postgres enum
  `sheet_kind` with the values `copy` and `recall`, default `copy`. Existing
  sessions are therefore 抄寫 without a data step (PRD FR-8; stage-2 PRD,
  Change boundary).
- **Schema — hint.** A 生字詞 gains `hint`, a text column, empty by default.
  The hint is not snapshotted on the Sheet's items: the preview reads the
  生字詞's current hint, so a hint changed later is on every reprint (PRD
  FR-10: the hint stays on the 生字詞). One migration carries both changes.
- **Hint length.** A hint is at most 20 characters, counted by character, and
  is trimmed. Longer is refused by every write path (UX default; the PRD
  leaves the length to the epic).
- **Printed form of a hint (RULE-4 by construction).** A pure function in the
  sheet domain takes a hint and every 生字詞 text on the Sheet and returns the
  hint with each character that occurs in any of those texts replaced by □.
  It walks characters, not UTF-16 units, so a character outside the Basic
  Multilingual Plane counts as one. Punctuation and spaces are kept. A
  character is matched with its compatibility forms, since a reader takes
  裏 and its compatibility look-alike for one character (review finding).
- **Print renders the computed text, never the input.** A browser prints an
  input's raw value. On a 默寫 block the hint input is therefore hidden from
  print and the printed hint is a static element, shown only in print; the
  pinyin input keeps printing its value as on a 抄寫 Sheet. Everything else
  that belongs to the screen only — flags, the printed-form note, the owner's
  reference label — is hidden from print.
- **The pinyin line prints in its computed form too** (review finding).
  pinyin-pro passes what it has no reading for through unchanged — a rare
  character, a letter, a digit — so a 生字詞's own character could reach a
  recall Sheet as its "pinyin". Two guards: the pinyin wrapper drops every
  character of the 生字詞 itself from the reading (no reading at all gives
  an empty pinyin), and a 默寫 block prints its pinyin through the same
  hiding as the hint, the input staying screen only — so even a character
  typed into the pinyin field prints as □. A pinyin line with nothing or a
  blank to show carries a third flag, 未有拼音，請加提示.
- **Block flags.** Three pure predicates in the sheet domain: a 生字詞 needs a
  hint when it is one character and its hint is empty; a printed hint is
  hidden entirely when nothing but □ and whitespace remains of it; a printed
  pinyin is not a reading when it is empty or holds a □. The preview shows
  單字未有提示 for the first, 提示遮掉後沒有字 for the second and
  未有拼音，請加提示 for the third. None blocks printing.
- **Owner's reference label.** A 默寫 block shows the 生字詞 itself in faint
  text, on screen only, so the owner knows which character a prompt is for
  (UX amendment 2026-11-27; FR-11's "as the child will see it" governs the
  prompt and what prints, not a screen-only label).
- **Preview data.** The preview's query joins each item to its 生字詞 by text,
  as the marking view does, and returns the 生字詞's id and hint beside the
  item. An item whose 生字詞 no longer exists shows no hint input.
- **Live preview.** The block is a client component. It receives the asked
  texts of the whole Sheet and recomputes the printed form and the flags as
  the owner types, with the same pure functions the server used for the first
  render.
- **Saving a hint from the preview.** On blur the hint is saved to the 生字詞
  by its id through a server action; a failed save keeps the typed text and
  shows an inline error. No path revalidation follows a save: the client
  already holds the truth it needs. The paper carries the hint as saved, so
  printing before a save lands, or after one was refused, shows the previous
  hint, as the UX spine says (review finding).
- **The List dialog.** 單個錄入, in its add and edit forms, gains an optional
  提示 field. Both server actions take the hint, trim it, and refuse one over
  the cap with a new reason. 批量貼上 never sets a hint.
- **Kind choice.** The picker holds the kind in client state, 抄寫 by default,
  and sends it when the Sheet is created. The server refuses a kind outside
  the two. A Sheet's kind cannot change afterwards.
- **Kind labels.** One constant set in the sheet domain pairs the codes with
  their labels, 抄寫 and 默寫; the switch, the sessions list and the marking
  view read it.
- **Layout.** A 默寫 block occupies the same cell as a 抄寫 block — pinyin
  line, hint line, a row of four 田字格 — so the pagination from phase 2 is
  unchanged: ten blocks per A4 page.
- **Marking.** Untouched. The marking view gains only the kind chip.
- **The preview page's title is ASCII only** (`Exam Champion`): a browser may
  print the page title in its header, and a Chinese word there could be a
  character the Sheet asks the child to write (RULE-4). Learned building
  issue 01.
- **列印.** The preview's toolbar has a 列印 button that opens the browser's
  print dialog — the Print toolbar ux-sheet-print had specified and stage 1
  had not built. Nothing prints by itself, and no flag disables it. Learned
  building issue 04.
- **The hint cap and its message** live once, in the list domain's
  constants, so one number drives the 單個錄入 dialog and the preview alike.
- **Seed.** The sheet seed takes an optional argument to make one 默寫 Sheet
  whose two 生字詞 carry a hint each, idempotent, so the tracer can be seen
  running.

## Testing Decisions

- **A good test** exercises a pure function through its public behavior with
  concrete inputs; it never reaches into how the function is written.
- **Seams.** The sheet domain's pure functions, as in phases 2 and 3:
  `printedHint` (hides every asked character, across items; keeps other
  characters, punctuation and spaces; walks by character; an empty hint
  stays empty), `needsHint` (one character and no hint), `isBlottedOut`
  (nothing but □ left), and the hint cap (trim; 20 passes; 21 is refused).
  The existing `layoutSheet` tests stand unchanged, which is the proof that
  pagination did not move.
- **Live recomputation** uses the same functions, so no separate seam.
- **Prior art** — the sheet domain's tests (`layout.test.ts`,
  `marking.test.ts`, `pinyin.test.ts`): vitest, node, beside the feature.
- **Not suite-tested** — print fidelity: verified by printing the page to PDF
  from headless Chrome — the browser's own print pipeline, short of a person
  pressing 列印 — and reading the PDF's text, against the epic's Done when:
  a 默寫 Sheet shows pinyin, printed hints and grids and not one asked
  character, a flag or a screen note. No print through the real dialog by a
  person is recorded.
- **Seams not confirmed by the owner** (absent on 2026-11-27); recorded here
  as a grilling default.

## Out of Scope

- Sign-in and users (phase 5). The owner is the only user until then.
- A 默寫 Sheet taking 生字詞 already marked known (stage-2 OQ-10; picking
  stays not-known only).
- Built-in or suggested hints; a dictionary of words (stage-2 PRD,
  Non-goals).
- A Sheet that mixes the two kinds, or a third kind.
- Server-side PDF; editing a Sheet's batch after creation; deleting sessions
  (unchanged from phase 2).
- Any change to marking (phase 3's).

## Further Notes

- Stage-1 OQ-1 (can this child read pinyin) stays the owner's. This phase is
  built on the default that he can; a hint carries an item whose pinyin he
  cannot, and SM-2 shows whether the prompts work.
- OQ-4 (glyph forms) stays open as before; the printed hint uses the body
  face, the model character is absent from a 默寫 Sheet.
- Deployment and the Neon swap wait on the owner, as before.
- After this phase the PRD is revisited: what the first 默寫 Sheets teach
  retires assumptions through an Update.
