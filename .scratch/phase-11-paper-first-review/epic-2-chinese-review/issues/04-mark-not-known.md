# Issue 04: the 字庫 shows the review, and offers 標回未會

Status: done

- [x] `src/features/list/constants.ts`: the display-state labels —
      未會, 待複習, 已會, 穩固 (`DISPLAY_STATES`, `displayStateLabel`;
      `constants.test.ts` extended first)
- [x] `src/app/list/page.tsx`: each row's chip follows `displayState`, with
      a line on it saying what the state means for the next Sheet
- [x] `src/features/list/actions.ts`: `markNotKnown(id)` — the row's state
      back to 未會 and its review fields cleared, the owner's row only
- [x] `src/features/list/components.tsx`: `MarkNotKnownButton` on a 已會 row,
      with a confirm

Notes, 2026-12-06: `DisplayState` is defined beside the other code sets in
`constants.ts` and `review.ts` imports the type, so there is one definition.
The 狀態 pills are untouched: 待複習 and 穩固 count as 已會 there (spec). The
chip's colour repeats its label — nothing is told by colour alone. Checked
in a browser in epic 3 issue 08.
