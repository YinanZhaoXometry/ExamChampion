# 08: Refactor sweep

**What to build:** nothing new. Cleanup only, after every other slice: what the build left behind — a dead prop, a hand-rolled header, a class list the shell now owns — and the spec's full verification once more on the final tree. Scope pushed out of another slice is a new slice, not this one.

Spec: [spec.md](../spec.md) (Testing Decisions) · IDs: all.

**Blocked by:** 01-shell-tracer, 02-chinese-screens, 03-math-screens, 04-one-name-and-palette, 05-plain-words, 06-not-found-and-error, 07-docs-and-spines.

**Status:** ready-for-agent

- [ ] no hand-rolled header, dead header prop or duplicated shell class list remains
- [ ] the spec's verification by running the app runs once more on the final tree: typecheck, lint, unit tests, production build, every signed-in screen signed in and signed out, phone width, the two print views, the two root pages
