# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools[woff]==4.69.1", "brotli==1.2.1", "skia-pathops==0.9.2"]
# ///
"""Build the web font of the model character from 自由香港楷書 (Free HK Kai).

Phase 16 (the owner, 2026-12-23): the model character — 查字's 田字格 and
the 抄寫 Sheet's model row — is set in 自由香港楷書, the Kai whose glyphs follow
《常用字字形表(2007年重排本)》. The official TTF is 6.4MB, too heavy to load
for a page that shows thirty characters, so this script cuts it into WOFF2
slices and writes one @font-face per slice, each with the unicode-range of
exactly the code points the slice holds. The browser then fetches only the
slices the page's characters are in — the way Google Fonts serves a CJK
family. A character the font lacks is in no range, so it falls to the next
family of `.kai-char` (globals.css) without a wasted request.

The font ships one weight, so the bold on 查字 is the browser's synthetic
one, which strokes every contour of a glyph. Some 240 of its glyphs are
drawn as contours that overlap (飛 is one; 228 of them among the code points
kept here), and a stroke along an overlapped contour shows as a hollow
stroke. So every glyph with more than one contour goes
through a boolean union (skia-pathops): the contours that overlap are merged,
the visible shape is the same, and the bold comes out solid.

Run from the repo root. The TTF is not committed; take it from the page
named below:

    uv run scripts/build-free-hk-kai.py /path/to/Free-HK-Kai_4700-v1.02.ttf

It writes public/fonts/<FOLDER>/ — font.css, the slices, NOTICE.txt; the
licensor's LICENSE.txt beside them is kept as committed — re-opens every
slice and checks it against the source glyph by glyph, and refuses a source
that is not the file recorded here.

The build is reproducible — the same TTF gives the same bytes — and the
folder is served with a year-long immutable cache (next.config.ts), so each
of its URLs keeps meaning the same glyphs for good. A re-run on the committed
folder changes nothing; a file that would differ (the pinned libraries
changed, another GROUPS) stops the script: change FOLDER for a new slice
set, or pass --force knowing that browsers holding the old files keep them
until the cache expires.
"""

from __future__ import annotations

import argparse
import hashlib
import io
import math
import sys
from pathlib import Path

import pathops
from fontTools import subset
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

REPO = Path(__file__).resolve().parent.parent
PUBLIC_FONTS = REPO / "public" / "fonts"

SOURCE = {
    "file": "Free-HK-Kai_4700-v1.02.ttf",
    "sha256": "b83308bfe4772b5c02fb5364cafbcf25288e5904416229c3145e3b4c43dd5a54",
    "url": "https://freehkfonts.opensource.hk/fonts/Free-HK-Kai_4700-v1.02.ttf",
    "page": "https://freehkfonts.opensource.hk/download/",
    "notice": "https://github.com/freehkfonts/freehkkai/blob/download/Notice%20for%20Use.txt",
}

FAMILY = "Free HK Kai"
FOLDER = "free-hk-kai-v1.02"

# What the web build keeps: the font's Han characters, and what a 生字詞 can
# be written with beside them. Han code points go in code-point order, 16 to
# a slice (some 300 slices of 9KB: a thirty-character Sheet fetches about
# 250KB, one looked-up character one slice); each other group is one slice.
# The scripts the base font carried and nothing here shows — kana, bopomofo,
# Cyrillic, box drawing — are left out.
GROUPS = [
    ("latin", [(0x0020, 0x007E), (0x00B7, 0x00B7), (0x2010, 0x205E)], 0),
    ("punct", [(0x3000, 0x303F), (0xFF00, 0xFFEF)], 0),
    ("han", [(0x4E00, 0x9FFF)], 16),
]

LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/"
LICENSE_LINE = (
    "Creative Commons Attribution 4.0 International (CC BY 4.0). "
    f"© 2016 自由香港字型. Source and attribution: {SOURCE['page']}"
)
MODIFIED_BY = "Exam Champion (scripts/build-free-hk-kai.py)"


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def in_ranges(code: int, ranges: list[tuple[int, int]]) -> bool:
    return any(low <= code <= high for low, high in ranges)


def slices_of(cmap: dict[int, str]) -> list[tuple[str, list[int]]]:
    """The slices as (file stem, code points), in the order they are written."""
    out: list[tuple[str, list[int]]] = []
    for name, ranges, chunk in GROUPS:
        codes = sorted(code for code in cmap if in_ranges(code, ranges))
        if chunk == 0:
            if codes:
                out.append((name, codes))
            continue
        pieces = [codes[i : i + chunk] for i in range(0, len(codes), chunk)]
        width = max(3, len(str(len(pieces))))
        out.extend((f"{name}-{index + 1:0{width}d}", piece) for index, piece in enumerate(pieces))
    return out


def read_outline(font: TTFont, glyph_name: str) -> pathops.Path:
    """A glyph's outline as skia-pathops has it, components drawn in place."""
    glyph_set = font.getGlyphSet()
    path = pathops.Path()
    glyph_set[glyph_name].draw(path.getPen(glyph_set))
    return path


class FlattenPen(BasePen):
    """An outline's curves flattened to polylines, contour by contour.

    BasePen splits fontTools' one-call-per-run qCurveTo into single
    quadratics with the on-curve points implied between the off-curve ones,
    so an outline and the same outline segmented another way flatten alike.
    """

    steps = 24

    def __init__(self) -> None:
        super().__init__(None)
        self.contours: list[list[tuple[float, float]]] = []
        self.current: list[tuple[float, float]] = []
        self.point: tuple[float, float] = (0.0, 0.0)

    def _moveTo(self, pt) -> None:
        self.current = [pt]
        self.point = pt

    def _lineTo(self, pt) -> None:
        self.current.append(pt)
        self.point = pt

    def _curve(self, *points) -> None:
        """Sample a Bézier of either degree at `steps` points along it."""
        degree = len(points) - 1
        for index in range(1, self.steps + 1):
            t = index / self.steps
            x = y = 0.0
            for k, (px, py) in enumerate(points):
                weight = math.comb(degree, k) * (1 - t) ** (degree - k) * t**k
                x += weight * px
                y += weight * py
            self.current.append((x, y))
        self.point = points[-1]

    def _qCurveToOne(self, pt1, pt2) -> None:
        self._curve(self.point, pt1, pt2)

    def _curveToOne(self, pt1, pt2, pt3) -> None:
        self._curve(self.point, pt1, pt2, pt3)

    def _closePath(self) -> None:
        self.contours.append(self.current)
        self.current = []

    def _endPath(self) -> None:
        self._closePath()


def ink_of(draw) -> tuple[float, ...]:
    """Where an outline's ink is: area, perimeter, centroid and box of its flattened contours.

    `draw` draws an outline into a pen — a skia-pathops Path, or a glyph as
    TrueType stores it. The curves are flattened finely, so two outlines of
    the same shape give the same numbers however they are segmented: a union
    and the glyph it is written into are not segmented alike, so they are
    compared by these rather than point for point.
    """
    pen = FlattenPen()
    draw(pen)
    area = perimeter = cx = cy = 0.0
    xs: list[float] = []
    ys: list[float] = []
    for contour in pen.contours:
        if len(contour) < 3:
            continue
        for (x0, y0), (x1, y1) in zip(contour, contour[1:] + contour[:1]):
            cross = x0 * y1 - x1 * y0
            area += cross
            perimeter += math.hypot(x1 - x0, y1 - y0)
            cx += (x0 + x1) * cross
            cy += (y0 + y1) * cross
        xs.extend(x for x, _ in contour)
        ys.extend(y for _, y in contour)
    area /= 2
    centroid = (cx / (6 * area), cy / (6 * area)) if abs(area) > 1e-9 else (0.0, 0.0)
    return (abs(area), perimeter, *centroid, min(xs), min(ys), max(xs), max(ys))


def ink_of_path(path: pathops.Path) -> tuple[float, ...]:
    return ink_of(path.draw)


def ink_of_glyph(font: TTFont, glyph_name: str) -> tuple[float, ...]:
    glyf = font["glyf"]
    return ink_of(lambda pen: glyf[glyph_name].draw(pen, glyf))


def same_ink(one: tuple[float, ...], other: tuple[float, ...], close: bool = False) -> bool:
    """Whether two outlines hold the same ink.

    Not close: what flattening may differ between two segmentations of one
    shape — a fiftieth of the perimeter, two tenths of the area, a unit on
    the centroid and the box. Close: the same stored outline read twice —
    the same numbers to a millionth.
    """
    if close:
        return all(abs(a - b) <= 1e-6 * max(1.0, abs(b)) for a, b in zip(one, other))
    area, perimeter = max(one[0], other[0]), max(one[1], other[1])
    return (
        abs(one[0] - other[0]) <= max(2.0, 0.002 * area)
        and abs(one[1] - other[1]) <= max(2.0, 0.02 * perimeter)
        and abs(one[2] - other[2]) <= 1.0
        and abs(one[3] - other[3]) <= 1.0
        and all(abs(a - b) <= 1.0 for a, b in zip(one[4:], other[4:]))
    )


def outline_signature(font: TTFont, glyph_name: str):
    """A glyph's points as stored, for a glyph the build must not touch."""
    glyph = font["glyf"][glyph_name]
    coordinates, end_points, _flags = glyph.getCoordinates(font["glyf"])
    return (glyph.numberOfContours, tuple(end_points), tuple(coordinates))


def unions_of(font: TTFont) -> dict[str, tuple[pathops.Path, tuple[float, ...]]]:
    """The glyphs whose contours overlap, each with its union and the ink of that union as stored.

    A glyph with one contour cannot overlap another, and a composite's
    contours belong to its parts; every other glyph goes through
    skia-pathops' simplify — the same call ufo2ft makes to remove overlaps:
    overlapping contours merged as TrueType fills them (non-zero), each
    contour wound the conventional way. Where the union holds different ink
    from the glyph — an edge that ran through another contour's is gone, a
    perimeter or an area changed — the contours overlapped; the glyph is kept
    here. The ink recorded is the union's after TrueType's integer rounding,
    which is what a slice stores.
    """
    glyf = font["glyf"]
    glyph_set = font.getGlyphSet()
    unions: dict[str, tuple[pathops.Path, tuple[float, ...]]] = {}
    for glyph_name in font.getGlyphOrder()[1:]:  # .notdef is never shown
        glyph = glyf[glyph_name]
        if glyph.isComposite() or glyph.numberOfContours <= 1:
            continue
        path = read_outline(font, glyph_name)
        before = ink_of_path(path)
        path.simplify(fix_winding=True, keep_starting_points=True)
        if same_ink(ink_of_path(path), before):
            continue
        pen = TTGlyphPen(glyph_set)
        path.draw(pen)
        stored = pen.glyph()
        unions[glyph_name] = (path, ink_of(lambda pen: stored.draw(pen, glyf)))
    return unions


def write_unions(font: TTFont, unions: dict[str, tuple[pathops.Path, tuple[float, ...]]]) -> set[str]:
    """Replace the overlapped glyphs a slice holds with their unions; their names."""
    glyf = font["glyf"]
    glyph_set = font.getGlyphSet()
    written: set[str] = set()
    for glyph_name in font.getGlyphOrder():
        if glyph_name not in unions:
            continue
        pen = TTGlyphPen(glyph_set)
        unions[glyph_name][0].draw(pen)
        glyf[glyph_name] = pen.glyph()
        written.add(glyph_name)
    return written


def name_records(font: TTFont, stem: str, count: int, ordinal: int, codes: list[int], merged: int) -> None:
    """The slice's own name table: the licensor's records kept, the modification named.

    CC BY 4.0 §3(a)(1): keep the creator's identification and the copyright
    and licence notices, say whether the material was modified, and name the
    licence. Name IDs 0, 1, 4 and 6 are left as the source wrote them; 3 and
    5 carry the slice's identity; 10, 13 and 14 say what was done and under
    what terms. Windows records only, which every browser and font tool reads.
    """
    name = font["name"]
    original = {record.nameID: record.toUnicode() for record in name.names if record.platformID == 3}
    if 0 not in original:
        raise SystemExit("the source font carries no copyright record to keep")
    first, last = codes[0], codes[-1]
    span = f"U+{first:04X}" if first == last else f"U+{first:04X}–U+{last:04X}"
    records = {
        2: "Regular",
        3: f"{original.get(3, FAMILY)}; web slice {ordinal} of {count}",
        5: f"{original.get(5, 'Version')}; modified: subset and WOFF2 by {MODIFIED_BY}",
        10: (
            f"A web slice of 自由香港楷書 (Free HK Kai) 4700 v1.02 ({len(codes)} code points, {span}), "
            f"modified from the original: this subset only, converted to WOFF2, the AAT tables "
            f"(morx, feat, prop) and FontForge's FFTM dropped, overlapping contours merged in "
            f"{merged} of its glyphs (the drawn shape unchanged)."
        ),
        13: LICENSE_LINE,
        14: LICENSE_URL,
    }
    for name_id, value in records.items():
        name.setName(value, name_id, 3, 1, 0x409)


def build_slice(
    source_path: Path,
    stem: str,
    count: int,
    ordinal: int,
    codes: list[int],
    unions: dict[str, tuple[pathops.Path, tuple[float, ...]]],
) -> tuple[bytes, set[str]]:
    """One slice as WOFF2, and the names of the glyphs whose contours were merged."""
    # recalcTimestamp off: head.modified stays the source's, so the same
    # slice builds to the same bytes every time.
    font = TTFont(source_path, recalcTimestamp=False)
    options = subset.Options()
    options.hinting = False  # the font has no instructions; nothing is lost
    options.name_languages = ["*"]  # the copyright notice in both of its languages
    options.drop_tables += ["FFTM", "morx", "feat", "prop"]
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=codes)
    subsetter.subset(font)
    merged = write_unions(font, unions)
    name_records(font, stem, count, ordinal, codes, len(merged))
    font.flavor = "woff2"
    buffer = io.BytesIO()
    font.save(buffer)
    return buffer.getvalue(), merged


def check_slice(
    data: bytes,
    codes: list[int],
    merged: set[str],
    unions: dict[str, tuple[pathops.Path, tuple[float, ...]]],
    source: TTFont,
) -> None:
    """What a written slice must hold: its code points, and each glyph as the source draws it.

    A glyph the build did not touch keeps the source's points; one whose
    contours were merged holds exactly the ink of the union built for it.
    """
    font = TTFont(io.BytesIO(data))
    cmap = font.getBestCmap()
    if set(cmap) != set(codes):
        raise SystemExit(f"a slice maps {len(cmap)} code points, not the {len(codes)} it was cut for")
    for code in codes:
        drawn, original = cmap[code], source.getBestCmap()[code]
        if original not in merged:
            if outline_signature(font, drawn) != outline_signature(source, original):
                raise SystemExit(f"U+{code:04X} does not draw as the source does")
            continue
        if not same_ink(ink_of_glyph(font, drawn), unions[original][1], close=True):
            raise SystemExit(f"U+{code:04X} does not hold the ink of its union")
    for record_id in (0, 13, 14):
        if not any(record.nameID == record_id for record in font["name"].names):
            raise SystemExit(f"a slice lost its name record {record_id}")


def css_unicode_range(codes: list[int]) -> str:
    runs: list[str] = []
    start = previous = codes[0]
    for code in codes[1:]:
        if code == previous + 1:
            previous = code
            continue
        runs.append(f"U+{start:04X}" if start == previous else f"U+{start:04X}-{previous:04X}")
        start = previous = code
    runs.append(f"U+{start:04X}" if start == previous else f"U+{start:04X}-{previous:04X}")
    return ", ".join(runs)


def font_css(slices: list[tuple[str, list[int]]]) -> str:
    head = f"""\
/*
 * 自由香港楷書 Free HK Kai 4700 v1.02 — the web slices of the model
 * character (phase 16). Generated by scripts/build-free-hk-kai.py from
 * {SOURCE['file']} (sha256 {SOURCE['sha256'][:16]}…); do not edit by hand.
 * © 2016 自由香港字型, licensed CC BY 4.0 ({LICENSE_URL}); source and
 * attribution: {SOURCE['page']}. Modified: a subset — the Han characters and
 * the punctuation a 生字詞 can be written with — cut into slices and
 * converted to WOFF2. NOTICE.txt and LICENSE.txt sit beside the slices.
 *
 * One @font-face per slice, with the unicode-range of exactly the code
 * points the slice holds, so a page makes the browser fetch only the slices
 * its characters are in. A character in none of them (the font has 4,819) is
 * drawn by the next family of `.kai-char` in globals.css.
 */
"""
    rules = []
    for stem, codes in slices:
        rules.append(
            f"""\
@font-face {{
  font-family: "{FAMILY}";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url("{stem}.woff2") format("woff2");
  unicode-range: {css_unicode_range(codes)};
}}
"""
        )
    return head + "\n" + "\n".join(rules)


def notice(slices: list[tuple[str, list[int]]], merged: set[str]) -> str:
    han = [code for stem, codes in slices if stem.startswith("han") for code in codes]
    return f"""\
自由香港楷書 Free HK Kai — notice

The files in this folder are a modified copy of
「自由香港楷書」(4700字) V1.02, {SOURCE['file']}, downloaded from
{SOURCE['url']}
on 2026-12-23 (sha256 {SOURCE['sha256']}).

Copyright © 2016 自由香港字型.
Licensed under the Creative Commons Attribution 4.0 International License:
{LICENSE_URL}

The licensor's terms, as published with the font ({SOURCE['page']}):

  字體標準來源：
  1.「自由香港楷書(Free HK Kai)」(下稱本字型) 是根據香港特別行區教育局課程發展處
    中國語文教育組於2012年所編制出版的《常用字字形表(2007年重排本)》為楷書字型基礎
    作出修改。
  2.本字型為「自由香港楷書」4700字版，根據《常用字字形表(2007年重排本)》共有
    4,762個小學生常用字。
  3.本字型修改來源於台灣全字庫正楷體(中華民國行政院國家發展委員會，CNS11643中文
    標準交換碼全字庫網站，http://www.cns11643.gov.tw )。

  授權詳情：
  1. 本字型以「共享創意署名4.0 國際授權條款」釋出。
  2. 本字型修改來源於台灣全字庫正楷體。此字庫以多種條款授權
     (http://www.cns11643.gov.tw/AIDB/copyright.do、
     http://www.cns11643.gov.tw/AIDB/news_view.do?sn=bv、
     http://data.gov.tw/principle)。
  3. 本字型以共享創意授權釋出，已乎合全字庫授權要求。

The project's credits and the full notice:
{SOURCE['notice']}

Modifications made by {MODIFIED_BY}:

  - Subset to the font's {len(han)} Han characters (U+4E00–U+9FFF) and to what a
    生字詞 can be written with beside them: ASCII, the middle dot, the
    general punctuation of U+2010–U+205E, the CJK symbols and punctuation and
    the halfwidth and fullwidth forms. The other scripts the base font
    carried are left out.
  - Cut into {len(slices)} slices: the Han characters in code-point order, 16 to
    a slice, one slice per other group. Each is one @font-face in font.css
    with the unicode-range of exactly its code points.
  - Overlapping contours merged in {len(merged)} glyphs, so that the browser's
    synthetic bold strokes them solid; the shape each glyph draws is the same.
  - Converted to WOFF2; the tables morx, feat, prop and FFTM dropped; the
    name table of each slice says what it is and that it was modified.
"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("ttf", type=Path, help="the official Free HK Kai 4700 v1.02 TTF")
    parser.add_argument("--force", action="store_true", help="replace files whose content would differ")
    args = parser.parse_args()

    digest = sha256(args.ttf)
    if digest != SOURCE["sha256"]:
        sys.exit(f"{args.ttf.name} is not {SOURCE['file']}: sha256 {digest}, expected {SOURCE['sha256']}")

    out = PUBLIC_FONTS / FOLDER
    if not (out / "LICENSE.txt").is_file():
        sys.exit(f"{out / 'LICENSE.txt'} is missing: the licensor's licence text is kept beside the slices")

    source = TTFont(args.ttf)
    slices = slices_of(source.getBestCmap())
    unions = unions_of(source)
    fresh: dict[str, bytes] = {}
    merged: set[str] = set()
    for ordinal, (stem, codes) in enumerate(slices, start=1):
        data, merged_names = build_slice(args.ttf, stem, len(slices), ordinal, codes, unions)
        check_slice(data, codes, merged_names, unions, source)
        merged |= merged_names
        fresh[f"{stem}.woff2"] = data
    fresh["font.css"] = font_css(slices).encode()
    fresh["NOTICE.txt"] = notice(slices, merged).encode()

    out.mkdir(parents=True, exist_ok=True)
    # A file that is already there as built stays as it is, so a re-run on
    # the committed folder changes nothing.
    to_write = []
    for name, data in fresh.items():
        target = out / name
        if target.is_file() and target.read_bytes() == data:
            continue
        if target.is_file() and not args.force:
            sys.exit(
                f"{target.relative_to(REPO)} would differ. The folder is served immutable: "
                "change FOLDER for a new slice set, or pass --force."
            )
        to_write.append(target)
    for target in to_write:
        target.write_bytes(fresh[target.name])

    han_slices = sum(1 for stem, _ in slices if stem.startswith("han"))
    sizes = [path.stat().st_size for path in out.glob("*.woff2")]
    print(
        f"{out.relative_to(REPO)}: {len(slices)} slices ({han_slices} Han of 16), "
        f"{sum(sizes) / 1024:.0f} KB of WOFF2, the largest {max(sizes) / 1024:.0f} KB; "
        f"font.css {len(fresh['font.css']) / 1024:.0f} KB; {len(merged)} glyphs with their "
        f"overlapping contours merged; {len(to_write)} file(s) written"
    )


if __name__ == "__main__":
    main()
