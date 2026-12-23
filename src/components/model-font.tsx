/**
 * The model character's font (phase 16; the owner, 2026-12-23: 「你帮我把字体
 * 改一下，改成我上面说的这个支持香港字形的字体」): 自由香港楷書 — Free HK Kai
 * 4700 v1.02, the open-source Kai whose glyphs follow 《常用字字形表(2007年
 * 重排本)》. The system Kai it replaces (Kaiti TC, DFKai-SB) draws a number of
 * characters in other forms — 趙 was the owner's example.
 *
 * It is bundled as WOFF2 slices (public/fonts/free-hk-kai-v1.02, built by
 * scripts/build-free-hk-kai.py), one @font-face per slice with the
 * unicode-range of exactly the code points the slice holds. A page therefore
 * fetches only the slices its characters are in: one slice of about 9KB for a
 * looked-up character, some 250KB for a thirty-character 抄寫 Sheet. The 4,819
 * Han characters it has are the List's world; one it lacks falls to the
 * system Kai behind it in `.kai-char` (globals.css). The font ships one
 * weight, so 查字's bold is the browser's synthetic one — which is why the
 * build merges the overlapped contours of 228 glyphs, so the bold strokes
 * them solid.
 */

/** What the slices' @font-face rules call the font (font.css). */
export const MODEL_FONT_FAMILY = "Free HK Kai";

/** The slices' @font-face rules: linked once, by the root layout. */
export const MODEL_FONT_STYLESHEET = "/fonts/free-hk-kai-v1.02/font.css";

/**
 * The stylesheet in the document head (React 19 hoists a `<link
 * rel="stylesheet" precedence>` wherever it is rendered and de-duplicates it
 * by href). Small and cached for good, so every screen may carry it: a screen
 * that shows a model character then never has to remember to.
 */
export function ModelFontStylesheet() {
  return <link rel="stylesheet" href={MODEL_FONT_STYLESHEET} precedence="default" />;
}

const LICENSE_PAGE = "https://freehkfonts.opensource.hk/download/";

/**
 * The credit CC BY 4.0 asks for where the font's glyphs are shown — on 查字
 * and on a 抄寫 Sheet's preview. One muted line; never printed (the paper is
 * the child's).
 */
export function ModelFontCredit() {
  return (
    <p className="print-hidden text-xs text-caption-soft">
      字體：
      <a
        href={LICENSE_PAGE}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-foreground"
      >
        自由香港楷書
      </a>
      （CC BY 4.0）
    </p>
  );
}
