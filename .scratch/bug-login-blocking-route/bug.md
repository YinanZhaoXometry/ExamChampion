# Bug: the production build fails on /login

Status: done

**Found:** 2026-12-01, in the sweep of phase 7, running `pnpm build` in the
phase worktree.

**Symptom:** `next build` stops while generating static pages: `Route
"/login": Next.js encountered uncached or runtime data during prerendering.`
(`at body`, `at html`), exit code 1, no `.next` to serve. No production build
of this app has passed since `/login` awaited `searchParams` (phase 5,
2026-11-28): phases 5 to 7 were verified on the dev server, where the route
renders on request. It bites at the first deployment, which runs this build.

**Not phase 7's:** the phase changed one line of `src/app/login/page.tsx`,
its tab title. With `export const instant = false` added beside it the build
passes (21 pages; `/_not-found`, which got the same line in phase 7, is
dynamic in production).

**Cause:** the page awaits `searchParams` — the sign-in mode and the
callback path live in the URL — outside `<Suspense>`. With Cache Components
on, a route that reads request data streams it or declares itself a blocking
route; the five signed-in screens have declared it since phase 5
(CONTRIBUTING.md §6), the sign-in page was missed.

**Fix:** `export const instant = false;` in `src/app/login/page.tsx`, as on
the signed-in screens. Verify with `pnpm build` (exit 0) and on the dev
server: `/login` and `/login?mode=signup` render, and signing in lands on
the `callbackURL` path.

**Scope:** one line and a gotcha in CONTRIBUTING.md §6; the sign-in card is
not touched. Its own worktree, per the repo's rule for a bugfix.

## Comments

- 2026-12-01, fixed on `fix/login-blocking-route`: `export const instant = false`
  in `src/app/login/page.tsx`. `pnpm build` exits 0 (21 pages; `/login` and
  `/_not-found` dynamic). On the dev server `/login` and `/login?mode=signup`
  render, and signing in through the card from
  `/login?callbackURL=%2Fmath%2Fbook` landed on `/math/book` (headless
  Chrome, the form typed and submitted; a first attempt that clicked too
  early, while the route was still compiling, stayed on the card — the
  gotcha CONTRIBUTING §6 already has).
