# Issue 04: the 字庫 shows the review, and offers 標回未會

Status: ready-for-agent

- [ ] `src/features/list/constants.ts`: the display-state labels —
      未會, 待複習, 已會, 穩固
- [ ] `src/app/list/page.tsx`: each row's chip follows `displayState`
- [ ] `src/features/list/actions.ts`: `markNotKnown(id)` — the row's state
      back to 未會 and its review fields cleared, the owner's row only
- [ ] `src/features/list/components.tsx`: `MarkNotKnownButton` on a 已會 row,
      with a confirm
