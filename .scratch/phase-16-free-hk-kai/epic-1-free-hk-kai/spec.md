# Phase 16: the model character in 自由香港楷書 — spec

Status: done

## The order (owner, 2026-12-23, verbatim)

「开源 / 免费方向：自由香港楷书（Free HK Kai）

现在有些文字，它的展示和香港常用的字形表里面的要求不太一样，比如说"赵"的"赵"字。你帮我把字体改一下，改成我上面说的这个支持香港字形的字体」

With two screenshots: 查字 showing 趙 as the app drew it, and the same
character in the form the owner wants. One message, no review, no PRD
before it — tracked here only (phase 13–15 pattern). No BMad epic.

This answers stage-1 PRD **OQ-4** (which Hong Kong glyph forms the printed
Sheet and the entered 生字詞 follow), deferred since 2026-11-25: the forms
of 《常用字字形表》, through 自由香港楷書. The UX run of stage 1 had named
this very swap as its stopgap (ux-sheet-print: "swap to 自由香港楷書 (CC BY
4.0)" if EDB forms were demanded).

## What it means

The glyph a child copies — the model character on 查字's 田字格 and on a
抄寫 Sheet's model row — is drawn in the Hong Kong forms: 自由香港楷書
(Free HK Kai), the open-source Kai built on 《常用字字形表(2007年重排本)》.

## What the code had

- `src/app/globals.css`: `.kai-char` named the system Kai alone — `"Kaiti TC",
  "BiauKai", "DFKai-SB", serif` — with the comment "No CJK webfont is
  bundled". Kaiti TC (macOS) and DFKai-SB (Windows) follow Taiwan's forms;
  which form a family saw depended on their device. The two users of the
  class: `ModelCell` (查字, bold) and `CopyCellView` (the 抄寫 model row).
- 查字's bold was already the browser's synthetic one (phase 13 issue 03:
  Chrome takes Kaiti TC Regular at every weight).
- 列印 (`PrintButton`) called `window.print()` at once.

## The font, as verified before any code (2026-12-23)

- The official download is **自由香港楷書 (4700字) V1.02**, published
  2017-01-13 at `https://freehkfonts.opensource.hk/download/` (TTF,
  6,396,120 bytes, sha256 `b83308bf…dd5a54`); the GitHub repo
  `freehkfonts/freehkkai` has only the licence and the notice.
- **CC BY 4.0** (`共享創意署名4.0 國際授權條款`), modified from 台灣全字庫
  正楷體; `OS/2.fsType = 0` (web embedding unrestricted).
- 14,061 code points: **4,819 Han characters** (U+4E00–U+9FFF; 4,768 of them
  in Big5), none outside the Basic Plane; one weight (OS/2 500); no hinting.
- 趙 (U+8D99) is in it.
- The name table carries the copyright in English and Chinese; the licensor's
  "Notice for Use" lists the terms, the credits and the origins.

## The design (coach defaults of 2026-12-23, open to the owner's veto)

- **Where.** Only the model character changes: `.kai-char` on 查字 and on
  the 抄寫 model row. The UI text, the pinyin, the 默寫 prompts, 批改, the
  數學 screens and 查字's box keep their fonts. The List's text is not
  redrawn in Kai.
- **Slices, not the file.** The TTF is 6.4MB; a whole web font would be
  2.5MB as WOFF2 and would load for one looked-up character. So
  `scripts/build-free-hk-kai.py` cuts it into **304 WOFF2 slices** — the Han
  characters in code-point order, 16 to a slice (302 slices, 9KB on
  average), one slice for ASCII and general punctuation, one for CJK
  punctuation and full-width forms — and writes `font.css`, one `@font-face`
  per slice with the **unicode-range of exactly its code points**. A page
  makes the browser fetch only the slices its characters are in (the way
  Google Fonts serves a CJK family); a character the font lacks is in no
  range and falls to the system Kai without a request.
- **What is kept.** The Han characters and what a 生字詞 can be written with
  beside them (ASCII, the middle dot, U+2010–U+205E, the CJK symbols and
  punctuation, the halfwidth and fullwidth forms). The base font's other
  scripts (Latin-extended, Greek, Cyrillic, kana, bopomofo, box drawing…)
  are left out.
- **The fallback.** `.kai-char` names `"Free HK Kai"` first and keeps
  `"Kaiti TC", "BiauKai", "DFKai-SB", serif` behind it: a character outside
  the 4,819 (𨋢, 㷇, …) is drawn as before, and so is every character until
  its slice arrives (`font-display: swap`).
- **Overlapping contours merged.** 242 glyphs of the font are drawn as
  contours that overlap (飛 is one). At regular weight that draws correctly;
  under the browser's synthetic bold, which strokes every contour, the
  overlapped strokes come out **hollow** (found in the first walk: 飛 on 查字).
  So the build runs every multi-contour glyph through a boolean union
  (skia-pathops' `simplify`, as ufo2ft's remove-overlaps does) and rewrites
  the **228** whose ink changes; the shape each glyph draws stays the same.
- **Bold stays.** The font ships one weight; 查字's 粗體 is the browser's
  synthetic bold over it, as it was over Kaiti TC (the owner's order of
  2026-12-22: 「用大字、方格里的粗体字显示」).
- **列印 waits for the font.** `PrintButton` awaits `document.fonts.ready`
  before `window.print()`, for 3s at most: a print before the slices arrive
  would put the system Kai's forms on paper.
- **The stylesheet** is linked once by the root layout (`ModelFontStylesheet`
  in `src/components/model-font.tsx`): 84KB raw, about 14KB gzipped, cached
  for good, so a screen that shows a model character never has to remember
  it.
- **Cached for good.** `next.config.ts` serves `/fonts/*` with
  `Cache-Control: public, max-age=31536000, immutable` (Next gives `public/`
  `max-age=0`): the second visit to a Sheet shows its glyphs without the
  fallback first. The folder is a built set that never changes in place — a
  rebuild that would change a file stops the script; a new set is a new
  folder.
- **The credit** CC BY 4.0 asks for: one muted line, 字體：自由香港楷書
  （CC BY 4.0）, linking the licensor's page — on 查字 and on a 抄寫 Sheet's
  preview, screen only. Beside the slices: the licensor's `LICENSE.txt`
  (CC BY 4.0), and `NOTICE.txt` (who made it, the licensor's terms verbatim,
  what was changed). Each slice's name table keeps the copyright in both
  languages and says it was modified.
- **The build is reproducible**: the same TTF and the pinned libraries give
  the same bytes (`head.modified` is kept, not re-stamped), so a re-run on
  the committed folder writes nothing; it re-opens every slice and checks it
  against the source (the untouched glyphs point for point, the merged ones
  by their ink).
- **Out of scope:** the list's UI text, 數學, the 默寫 Sheet (it prints no
  model character), what a family's own device does with a character the
  font lacks. No migration.

## Slices

| # | Issue | What |
|---|-------|------|
| 01 | font-slices | The build script; the slices, `font.css`, `LICENSE.txt`, `NOTICE.txt` |
| 02 | model-character-font | `.kai-char`, the stylesheet link, the cache rule, 列印's wait, the credit, the test |
| 03 | records-verification | The records (AGENTS.md, the PRD's OQ-4, GLOSSARY, CONTRIBUTING, the map, the design notes) and the verification run |

## Acceptance

- 查字 draws 趙 in the form of the owner's second screenshot, bold, and 飛
  and its like with solid strokes under the synthetic bold.
- A 抄寫 Sheet's model row is 自由香港楷書 on screen and in the PDF (the
  font is embedded by name); its preview's 列印 opens the dialog only after
  the slices have loaded.
- A page fetches only the slices of the characters it shows; a character the
  font lacks is drawn by the system Kai.
- `pnpm test`, `pnpm typecheck`, `pnpm lint` green; `traditional.test.ts`
  still green (no heavy import reached a client component: `model-font.tsx`
  is plain JSX).
- `uv run scripts/build-free-hk-kai.py <ttf>` on the committed folder writes
  nothing.
