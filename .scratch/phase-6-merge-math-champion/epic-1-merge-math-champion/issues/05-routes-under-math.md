# 05: the 數學 screens under `/math`

Status: done (2026-11-30)

## Why

Both apps had `/print` and `/login`. This repo's PRD and UX spines name
`/list`, `/print` and `/marking`, so those stay; the 數學 screens move under
one prefix.

## What was done

- `src/app/(user)/` → `src/app/math/(user)/`; `home/page.tsx` →
  `math/(user)/page.tsx` (`/math`). `(admin)/admin` stays at `/admin`.
- Route literals in 24 files: `/home` → `/math`, `/book|bank|practice|print|
  settings` → `/math/…`; `href="/"` in four headers → `/math`.
- `src/proxy.ts`: prefixes `/math` and `/admin` added.
- Links between subjects: 數學 in the 語文 header (`AppHeader`), 語文 in the
  數學 home nav.
- Page titles: `src/app/math/layout.tsx` (數學 | Exam Champion) and the admin
  layout's own, since the root default names the List.

## Comments

- The first rewrite ran over all of `src`, 語文 included. Caught by the diff
  before anything was staged; the seven 語文 files were restored from the
  index and the table rename re-applied. Rule: scope a rewrite to the files
  the merge added (`git status` `A`/`R`), never to a grep over the tree.
