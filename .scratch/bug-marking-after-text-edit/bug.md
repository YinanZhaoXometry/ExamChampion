# Marking misses a 生字詞 whose text was edited after it was printed

**Status:** needs-triage

Found on 2026-11-27 while designing phase 5 (ownership), which has to scope
the same join. Not caused by phase 4 or 5: present since phase 3 (marking).

## What happens

1. Print a Sheet that contains 學.
2. In the List, edit that 生字詞's text (學 → 學生). Stage 1 allows it; the
   edit is how a typo is fixed.
3. Mark the Sheet without tapping that item.

Expected: the 生字詞 becomes 已會 (RULE-3: everything not tapped becomes
known). Actual: its state does not change. The marking view also shows it as
未會 whatever its real state is.

## Why

A Sheet's item keeps a snapshot of the 生字詞's text and has no link to the
生字詞's id. Marking finds the 生字詞 to flip with `WHERE text IN (the
snapshot texts)`, and the marking view joins on the same text. Once the text
is edited, the snapshot no longer names any row: the state flip updates
nothing, and the view's join yields no state (rendered as 未會).

The same stale-snapshot join now carries the recall Sheet's hint (phase 4):
an edited 生字詞 shows no hint on an old 默寫 Sheet and offers no hint input.

## A fix to consider (not decided)

Carry the 生字詞's id on each Sheet item when the Sheet is created, and match
by id for marking, the view and the hint. Existing items would be backfilled
once by (user, text) — the phase-5 ownership column makes that join safe.
Uniqueness within a user keeps the backfill unambiguous.

## Where it sits

Independent of phase 5. It was kept out of that phase on purpose: scope is
decided, not discovered. Triage after phase 5 merges, in its own bugfix
worktree (`fix/<slug>`).
