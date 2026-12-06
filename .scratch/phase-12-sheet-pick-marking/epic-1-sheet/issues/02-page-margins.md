# Issue 02: each page draws its own 14mm margin

Status: done

- [x] `src/app/globals.css`: `@page { margin: 0 }`; `.print-page` pads 14mm,
      screen and paper; no trailing blank page
- [x] `src/app/print/[id]/page.tsx`: each page is a `.print-page` section,
      on screen a white A4 page
- [x] printed from headless Chrome both ways — with the dialog's margins
      default and forced to none — and measured

Notes, 2026-12-06: the rule that makes the margin is the preview page's own
`@page { margin: 0 }`, rendered in a `<style>` on that page — not a change to
globals.css, whose 14mm the 數學 sheets still print on (they rely on it, and
would lose it the same way under a dialog set to no margins; not in this
phase). Printed from headless Chrome twice, with the page margin as the page
says and forced to zero from outside: the word positions are identical
(`cmp` on `pdftotext -bbox`), 14mm from each edge. A 48-word Sheet prints two
pages and no blank third.
