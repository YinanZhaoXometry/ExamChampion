# Issue 01: the font slices

Status: done

- [x] The font verified before any code: the official V1.02 TTF (sha256
      `b83308bf…`), CC BY 4.0, 4,819 Han characters, one weight, 趙 in it.
- [x] `scripts/build-free-hk-kai.py` (PEP 723 header; `uv run` gets the
      pinned fonttools, brotli and skia-pathops): refuses a source that is
      not the recorded file; cuts the kept code points into 304 slices; writes
      `font.css`, `NOTICE.txt`; re-opens every slice and checks it; writes
      nothing on a re-run over the committed folder.
- [x] `public/fonts/free-hk-kai-v1.02/`: 304 `.woff2` (2,927KB; the largest
      30KB), `font.css` (84KB), `LICENSE.txt` (the licensor's CC BY 4.0
      text, as shipped with the download), `NOTICE.txt`.
- [x] Each slice's name table: the copyright in English and Chinese kept,
      a unique ID and version that say "web slice n of 304" and "modified",
      a description of the change, the licence and its URL.
- [x] Found on the way — hollow strokes under the synthetic bold (飛): the
      font's overlapped contours. The build now merges them (228 glyphs) and
      checks the merged glyphs by their ink; the walk compared all 4,819 Han
      characters pixel by pixel against the source TTF (4,690 identical; the
      129 that differ are the merged ones, a hairline of anti-aliasing along
      the re-segmented curves, the shape the same).
- [x] Found on the way — non-reproducible bytes: fontTools re-stamps
      `head.modified` with the build time unless `recalcTimestamp` is off;
      with it off, three builds gave the same bytes.

## Comments

- 2026-12-23: the size of a slice was chosen on measurements (8, 12, 16, 24,
  32, 48 characters per slice): 16 gives a thirty-character Sheet about
  255KB against 2.5MB for the whole font, with some 300 files.
