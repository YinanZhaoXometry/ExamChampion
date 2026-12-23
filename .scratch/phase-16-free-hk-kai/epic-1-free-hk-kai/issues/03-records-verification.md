# Issue 03: the records and the verification

Status: done

Blocked by: 02

- [x] The verification run on the phase branch, with `main` (095c43f) merged
      in: `pnpm test` 277 tests, 29 files (269 + the 8 of
      `model-font.test.ts`); `pnpm typecheck`, `pnpm lint` — all exit 0.
      `pnpm build` exits 0; `pnpm start` on the build:
      - `/fonts/free-hk-kai-v1.02/*` answers `Cache-Control: public,
        max-age=31536000, immutable`, the slices as `font/woff2`.
      - `/login`'s HTML carries the stylesheet link once, in `<head>`; the
        built CSS says `.kai-char{font-family:Free HK Kai,Kaiti TC,BiauKai,
        DFKai-SB,serif}`.
      - 查字: 趙飛黃骨食門溫牀羣峯 — ten cells, all ten in `Free HK Kai 4700
        (web)`, the credit under the results; 9 slices and the stylesheet,
        109KB.
      - The 16-word 抄寫 Sheet: its 32 model characters in the font, 26 faces
        loaded and 0 loading; a real click on 列印 reached `window.print()`
        with 26 loaded, 0 loading, and the button came back enabled; the
        A4 PDF (one page) embeds the font by name.
      - `uv run scripts/build-free-hk-kai.py <ttf>` over the committed
        folder: 0 file(s) written.
- [x] AGENTS.md: the phase 16 paragraph, the build command, the hard rule
      on `public/fonts/`.
- [x] The stage-1 PRD: OQ-4 answered with the owner's words; FR-5 and FR-16
      their notes; the non-goals line that said "the device's own glyph". The
      stage-2 PRD's line on the open stage-1 questions.
- [x] `docs/GLOSSARY.md`: 自由香港楷書; 查字's entry no longer says system
      Kai.
- [x] `docs/agents/issue-tracker.md`: the phase 16 record paragraph.
- [x] `docs/project-structure.md`: `public/fonts/`, the build script,
      `model-font.tsx`, the cache rule, `.kai-char`, the glossary line, the
      phase 16 tracker — and what the map had missed: the phase 15 tracker,
      `scripts/migrate-on-deploy.ts`, and its sentence that `.github/` was
      not present (it is, since 2026-12-23).
- [x] CONTRIBUTING.md: §4's entry; three gotchas in §6 (the synthetic bold
      over overlapped contours, `head.modified`, printing before a lazily
      loaded font).
- [x] README.md: a Credits section; `public/fonts/` in the layout block.
- [x] The design notes, superseded in part and saying so: ux-sheet-print,
      ux-shengzi-list and ux-app-shell's DESIGN.md (the rule "never load a
      CJK webfont" now has its one exception), epic-sheet-print's Notes,
      the stage-1 initiative file and epic-shengzi-list's OQ-4 lines.

## Comments

- 2026-12-23: a click on 列印 in headless Chrome starts a print that only
  CDP can finish, so a `Page.printToPDF` sent right after it is refused
  ("Page is already being printed"). The walk wrapped `window.print` to
  read the faces at the moment of the call, and printed a fresh load.
