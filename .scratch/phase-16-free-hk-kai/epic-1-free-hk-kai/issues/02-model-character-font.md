# Issue 02: the model character's font in the app

Status: done

Blocked by: 01

- [x] `src/components/model-font.tsx`: `MODEL_FONT_FAMILY`,
      `MODEL_FONT_STYLESHEET`, `ModelFontStylesheet` (the `<link
      rel="stylesheet" precedence>` React hoists and de-duplicates),
      `ModelFontCredit` (the CC BY 4.0 line, print-hidden).
- [x] `src/app/layout.tsx`: the stylesheet, once, for every screen.
- [x] `src/app/globals.css`: `.kai-char` names `"Free HK Kai"` first, the
      system Kai behind it; the comment rewritten.
- [x] `next.config.ts`: `/fonts/:path*` → `Cache-Control: public,
      max-age=31536000, immutable`.
- [x] `src/features/sheet/components.tsx`: `PrintButton` awaits
      `document.fonts.ready` (3s at most) before `window.print()`;
      `CopyCellView`'s comment.
- [x] `src/features/lookup/components.tsx`: the credit under the panel;
      `ModelCell`'s comment (the bold is synthetic, as over Kaiti TC).
- [x] `src/app/print/[id]/page.tsx`: the credit on a 抄寫 preview's
      screen-only block (a 默寫 Sheet shows no model character).
- [x] `src/components/model-font.test.ts`: the stylesheet's faces (one
      family, swap, 400; one file each and every file declared; every code
      point in one slice; 趙媽長裡衞飛掬，。A in one slice, 𨋢㷇 in none),
      `.kai-char`'s order, the cache rule, the licence and the notice.
- [x] The walk (dev server, headless Chrome): 查字 — 22 characters, 20 in
      `Free HK Kai 4700 (web)` and 𨋢, 㷇 in `Kaiti TC`; 18 slices and the
      stylesheet, 201KB. A 16-word 抄寫 Sheet — all 32 model characters in
      the font, 197KB; 列印 pressed: 39 faces loaded, 0 loading; the PDF
      embeds the font by name; the credit on both screens.
