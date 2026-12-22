# Issue 01: the converter — `toTraditional`

Status: done

- [x] `opencc-js` as a dependency (`pnpm add opencc-js`; MIT and Apache-2.0)
- [x] `src/features/list/traditional.ts` (+ test, written first):
      `toTraditional` — Simplified to the Hong Kong form through OpenCC's
      `s2hk`, words read as words; Traditional kept exactly as typed (a
      character the reverse conversion changes vouches for its text), except
      next to a character that converts on its own; letters, digits and
      punctuation come back as they went in; idempotent
- [x] `src/features/list/tokens.ts`: `parseTokens`, moved out of `entries.ts`
      so the paste dialog's word count (a client component) does not load
      the converter
- [x] a source-reading test: no file under `src` that begins with
      `"use client"` reaches `traditional`, `entries` or `lookup.ts` through
      its imports (stopping at `"use server"` files), nor imports
      `opencc-js`; checked against a planted client file, which it names

Settled in the probes before the code (2026-12-22): converting whenever
`s2t` changed anything rewrote valid Traditional words (攀岩 → 攀巖, 長征 →
長徵, 東涌 → 東湧); converting only on a Simplified-only glyph, with the
glyph list drawn from Big5, left 以后 and 什么 unconverted (Big5's level 1
also carries 儿, 听, 坏 — old characters that share a Simplified glyph). The
rule that came out: OpenCC's two directions decide, plus the short list of
characters Hong Kong writes as themselves (spec, ASSUMPTION 3).
