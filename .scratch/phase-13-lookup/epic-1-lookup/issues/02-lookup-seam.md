# Issue 02: the lookup seam and its server actions

Status: done

- [x] `src/features/lookup/lookup.ts` (+ test, written first): which
      characters a lookup takes, in the order typed, repeats once; what it
      skips and names; the cap; which characters are new to a List
- [x] `src/features/lookup/actions.ts`: `lookupChars` (reads the session;
      with the setting on, adds each new character as a one-character 未會
      生字詞 under 我的年級), `addLookedUp` (the button with the setting
      off), `setLookupAutoAdd` (the switch)

Notes, 2026-12-22: the write stayed with the List —
`src/features/list/writers.ts` gained `insertShengziRows` (not a server
action: the session and the checking are the lookup's), which inserts with
`onConflictDoNothing` on the user and text and returns what landed. The
lookup action found on review that a character filed in between its read
and its add would show no state at all; it now reads as 已在字庫 (the one
way an add is skipped). Thirteen tests for the seam: a character outside
the Basic Plane is one, spaces separate and are not named, repeats count
once towards the cap.
