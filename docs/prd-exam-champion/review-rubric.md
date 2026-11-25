# Rubric review: prd-exam-champion.md

Reviewed 2026-11-25 against rubric-planning and guidance-planning, template prd
v1.1.0, both memlogs and the brief. Read-only review; this file is the only
write.

## Verdict

The PRD is decision-ready and earned: every "(owner, date)" citation and every
quotation verifies against a fact-by-user or decision-by-user memlog entry of
that date (or accepted P1–P10 / OQ-5), the MVP boundary and the three parked
topics are handled correctly, and nothing was invented to fill a section. It
ships once three things are fixed: OQ-7's gate contradicts itself, UJ-1 claims
FR-6 without a journey beat that chooses the Sheet kind, and the 1,169-word
body sits just past the two-page ceiling with Vision ¶2 duplicating UJ-1 as
the first cut.

## The three fixes that matter most

1. **OQ-7's gate must say one truth.** It reads "Needed before accounts are
   designed, which the first build touches" and then "Blocks nothing in the
   first version". If the first build designs accounts, OQ-7 gates the first
   build; if it does not, delete "which the first build touches" and say the
   accounts design lands in the later version.
2. **Make UJ-1's "Realized by" match the journey.** FR-6 (choose copy vs
   recall) is listed, but no UJ-1 beat exercises the choice. Add one clause
   ("the owner chooses the kind of Sheet: copy or recall") or drop FR-6 from
   the list until it ships.
3. **Cut back under the ceiling and quiet the RULE-1 tension.** Compress
   Vision ¶2 to one sentence pointing at UJ-1 (the body is 1,169 words
   against roughly 1,000–1,100 for two pages), and either scope RULE-1 ("In
   this stage…") or reword OQ-7's "one per child" so no reading implies a
   child using the app.

## Findings by dimension

### 1. Decision-ready — strong

No finding. One thesis (List → Batch → Sheet → mark → re-pick) holds from
Vision through SM-1; all four Decisions carry owner entries of 2026-11-25 in
the memlogs, each naming what it beat.

### 2. Earned

- **E-1, medium** — Vision ¶2 ("The owner keeps the 生字詞 in one List, picks
  a Batch… the rest count as known") restates UJ-1 beat for beat, and the
  recall deferral is stated three times (Decisions bullet 4, MVP scope, OQ-5).
  Fix: compress Vision ¶2 to one line pointing at UJ-1; keep the deferral in
  MVP scope and OQ-5 and trim the Decisions bullet to a pointer. This is the
  first cut if the ceiling is enforced.

### 3. Testable

- **T-1, low** — FR-5 carries two checkable results: "compiled into a Sheet
  with writing grids and Hanyu Pinyin" and "the owner can correct it before
  printing". Fix: fold the correction in as a qualifier ("…pinyin — correctable
  before printing"), or let the epic split it.
- **T-2, low** — FR-8 ("the owner can tell which 生字詞 are not known")
  repeats FR-2's display; only the picking context is new. Fix: fold into
  FR-4 ("picking shows every not-known 生字詞") or say what the picker adds
  beyond FR-2.
- Otherwise each of FR-1 to FR-8 carries at most one checkable result, edge
  cases are left to the epics, and no vague adjectives appear in the FRs.

### 4. Honest scope

- **H-1, clean** — citations audit passes: "lost points in this final exam"
  (owner, 2026-11-24) is verbatim in the brief memlog; 暂时是我自己用,
  后面应该要支持多用户登录, AB应该都支持让用户选择, 现在先focus在生字词记忆上面
  and the math-champion line (owner, 2026-11-24/25) all held verbatim; the
  non-goals bar traces to accepted P6, the SM-1 bar to accepted P9, the MVP
  deferral to accepted P8/OQ-5. No unsupported citation found.
- **H-2, low** — SM-1 "It validates FR-5 and FR-7" is a coach narrowing with
  no owner backing; marks lost at school exercise the whole loop. Fix: "It
  validates the loop, FR-1 to FR-8", or drop the mapping.
- Non-goals are explicit; OQ-1 to OQ-6 each name owner, needed-by and block;
  OQ-7 fails this (U-1). The MVP boundary (FR-1 to FR-5, FR-7, FR-8, copy
  kind only; FR-6 deferred) is consistent with FR-6, OQ-1, OQ-2 and resolved
  OQ-5. Pass.

### 5. Usable downstream

- **U-1, high** — OQ-7 contradicts itself (see fix 1 above).
- **U-2, medium** — RULE-1 "The child never uses the app or looks at a screen
  for it" is unqualified, while OQ-7 floats "one login per family, or one per
  child"; a per-child login implies a child using the app. Fix: scope RULE-1
  to this stage, or reword the OQ-7 option ("one per family, or one per child
  account the parent operates").
- **U-3, medium** — traceability: FR-6 sits in UJ-1's "Realized by" with no
  choosing beat in the journey (fix 2 above). FR-1 to FR-3 trace to the stated
  need (the grouped List, owner 2026-11-24), which the check allows; every
  UJ-1 beat that needs the product maps to FR-4, FR-5, FR-7 or FR-8.
- **U-4, low** — RULE-4 ("Before building anything, look to math-champion…")
  is process guidance, not a rule the product below obeys. Fix: reword as a
  build constraint ("Reuse what math-champion has for batch picking, printing
  and marking before building new") or move it to Decisions.
- **U-5, low** — term drift in OQ-4: "the typed entries" and "the entry form"
  stand in for the glossary's 生字詞. Fix: "the typed 生字詞" and "the form
  生字詞 are entered in". All other glossary terms (List, 年級, known/not
  known, Batch, Sheet, copy/recall kind) are used exactly as defined.
- **U-6, medium** — length: body is 1,169 words by `wc -w` (frontmatter and
  TOC excluded) against a two-page ceiling of roughly 1,000–1,100; at or just
  past it. Cut first: Vision ¶2 (E-1), then the Decisions bullet 4 pointer.
  No screens, architecture or data demanded anywhere — altitude is right.

### 9. Internal contradictions

Covered by U-1 and U-2. No others found: RULE-3's state machine matches FR-7
(becomes known unless marked) and FR-8 (picking reads not-known), and Decisions
bullet 4, MVP scope and OQ-5 agree on the recall deferral.

## Done when

| Done-when line | Verdict |
|---|---|
| Every FR can be checked at its altitude | Pass (FR-5 borderline, T-1) |
| Every FR traces to a journey or need | Pass (FR-1–3 to the stated grouped List; FR-4–8 to UJ-1) |
| Every journey beat that needs the product has an FR | Pass (compiles→FR-5, marks→FR-7, picks/tells→FR-4, FR-8; the child writes needs no product) |
| Non-goals and out-of-scope items are explicit | Pass |
| Above hobby stakes, success metrics name counter-metrics | N/A — hobby stakes |
| Shape fits the product; hobby work stays light | Pass (capability spec; optional sections settled out with reasons, memlog 2026-11-25) |
| The user remembers making every decision in it | Pass (all four Decisions have owner entries of 2026-11-25) |
| Nothing was invented to fill a section | Pass with caveats (SM-1's FR mapping and OQ-7's "first build touches" are coach framing, H-2, U-1) |
