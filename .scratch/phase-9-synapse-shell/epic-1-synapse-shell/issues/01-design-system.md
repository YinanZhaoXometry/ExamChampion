# 01: 設計體系

**What to build:** synapse's shadcn/ui subset in `src/components/ui/` + `cn()`
in `src/lib/utils.ts`; the light token set and component-layer classes
translated into `globals.css` under Tailwind 4 `@theme inline`; the cream
canvas + gradient blobs body; fonts Inter + Source Serif 4 with CJK
fallbacks. The practice sheet's print CSS and `.kai-char` stay verbatim.

**Status:** done

- [x] the ui subset compiles against the tokens; `retired-values.test.ts` passes
- [x] body renders the cream canvas + three radial blobs; fonts load
- [x] typecheck and lint pass

- 2026-12-03, done by the agent session in the worktree. The 13-file shadcn subset compiles against the @theme inline tokens; `retired-values.test.ts` passes (synapse's values are outside the banned set); the cream canvas + blobs render on every screen; fonts load from Google with CJK fallbacks.
