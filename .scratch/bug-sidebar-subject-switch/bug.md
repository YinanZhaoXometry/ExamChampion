# Bug: the sidebar shows only the on-screen subject, so 數學 is unreachable

Status: done

**Found:** 2026-12-03, by the owner: 「为什么数学的功能没有了，我说了需要能选择科目怎么没有呢」.

**Symptom:** after phase 9's sidebar, a signed-in user lands on `/list`
and the sidebar lists only 語文 (字庫/列印練習紙/批改). No link to `/math`
exists anywhere in the chrome of a 語文 screen (the brand goes to `/list`;
only the 404 card and the admin layout link into `/math`), so the 數學
features — all still under `/math/…` — cannot be reached by clicking. On a
數學 screen the mirror image: no way back to 語文. Stage 3's header carried a
subject switch (語文｜數學, `subject-nav.tsx`); phase 9 deleted that file with
the header and shipped nothing in its place.

**Not the 數學 features':** all `/math` routes, the 題庫, 學習本, practice,
print sessions, goals and `/admin` were untouched and working; only the nav
reachability regressed.

**Cause:** `AppShell` computed `groups = subject === "none" ? [] :
NAV_GROUPS[subject]` — the sidebar rendered only the on-screen subject's
group. Phase 9's own issue 02 asked for "grouped nav 語文/數學" and its
component comment already claimed it ("the subject nav groups (語文, 數學
with 奧數 …)"), but the code filtered to one subject. The walkthrough
reached `/math/bank?topic=奧數` from a 數學 screen, so the missing cross-
subject link never surfaced.

**Fix:** the sidebar and the mobile drawer now render `sidebarGroups()` —
both subjects' groups, 語文 then 數學 (管理 for an admin stays below) — on
every screen, so choosing a subject is one click into its group. The active
item still comes from `currentNavItem(subject, …)`, which only ever marks
an item of the on-screen subject. Pure seam added in `shell-model.ts`,
unit-tested beside the rest (`sidebarGroups` lists both labels; its hrefs
cover `/math`, `/list` and 奧數).

**Scope:** `src/app/_components/shell-model.ts` (+ `sidebarGroups`),
`src/app/_components/app-shell.tsx` (render it in the sidebar and the
drawer), `shell-model.test.ts`. Its own worktree, per the repo's rule.

## Comments

- 2026-12-03, fixed on `fix/subject-switch`. `pnpm test` 181 passed,
  `pnpm typecheck`, `pnpm lint`, `pnpm build` all exit 0 (the build first
  failed in the fresh worktree for want of `.env.local` — gitignored, it
  does not travel with a worktree; copied from the main checkout). On the
  dev server (browser, dev user): sign-in lands on `/list` with 語文 and
  數學 groups both in the sidebar; 數學 → 首頁 lands on `/math` with 首頁
  active; 字庫 from there returns to `/list` with 字庫 active (the active
  pill follows the client transition; a read in the same tick as the
  navigation still sees the old mark — wait for the render).
