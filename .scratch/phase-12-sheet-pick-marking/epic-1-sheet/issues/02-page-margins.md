# Issue 02: each page draws its own 14mm margin

Status: todo

- [ ] `src/app/globals.css`: `@page { margin: 0 }`; `.print-page` pads 14mm,
      screen and paper; no trailing blank page
- [ ] `src/app/print/[id]/page.tsx`: each page is a `.print-page` section,
      on screen a white A4 page
- [ ] printed from headless Chrome both ways — with the dialog's margins
      default and forced to none — and measured
