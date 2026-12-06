# Issue 02: delete a Sheet from the 批改 list

Status: done

- [x] `src/features/sheet/actions.ts`: `deleteSheet` — the signed-in user's
      own Sheet, its items with it; the 生字詞 untouched
- [x] `src/app/marking/page.tsx` + `src/features/sheet/components.tsx`: the
      card is no longer one link; 「刪除」 behind a confirm

Notes, 2026-12-06: the card now names its Sheet — the time, and its first
eight words — since a list that can delete has to say which Sheet is which
(`listSessions` returns the words in print order). Walked: a cancelled confirm
leaves the list as it was; a confirmed one removes the card, and in the
database the Sheet and its items are gone while the words keep the states
their marking gave. The action was called straight from a script (§6): with
this user's cookie against another user's Sheet and against a made-up id it
answered `not_found` and nothing moved; a second call on the deleted Sheet
answers `not_found` too.
