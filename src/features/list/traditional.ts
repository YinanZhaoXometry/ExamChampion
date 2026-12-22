import * as OpenCC from "opencc-js/core";
import * as CN_TO_T from "opencc-js/preset/cn2t";
import * as T_TO_CN from "opencc-js/preset/t2cn";

/**
 * Simplified to Traditional, the List's one way in (phase 14; the owner,
 * 2026-12-22: 「始终记住，我加入字库的永远都是繁体字，以及展示给用户的也是
 * 繁体字」). OpenCC (opencc-js, the JavaScript port of Open Chinese Convert)
 * reads the text as words, in the Hong Kong form — the one HK school
 * textbooks print: 头发 → 頭髮 and 发展 → 發展, 干净 → 乾淨 and 干部 → 幹部,
 * 卫 → 衞, 面条 → 麪條.
 *
 * What is already Traditional comes back as typed. A character that is
 * Traditional only (媽, 長, 裡, 著 — one the reverse conversion would
 * change) vouches for the text it is in, which is then left alone: 衛生 stays
 * 衛生 rather than the standard 衞生, and 長征 keeps its 征. A character that
 * converts on its own says Simplified was typed, and then everything that is
 * neither Traditional only nor in KEPT_AS_TYPED converts — 爱媽 → 愛媽.
 *
 * Server only: the dictionaries are about a megabyte. The test beside this
 * file reads the source to keep it out of client components.
 */

const toHongKong = OpenCC.ConverterBuilder(CN_TO_T)({ from: "cn", to: "hk" });
const toSimplified = OpenCC.ConverterBuilder(T_TO_CN)({ from: "t", to: "cn" });

/**
 * Characters that are Simplified glyphs too, but that Hong Kong writes as
 * themselves — the coach's list of 2026-12-22, open to the owner's veto:
 * 岩 not 巖 (攀岩), 准 (准許), 斗 (北斗), 征 (長征), 涌 (東涌), 划 (划船),
 * 游 (游泳), 杰, 朴, 涂 and 范 (names), 伙 (伙記), 余 (我, the surname), 凶
 * (凶手), 虱, 雇 (解雇), 霉 (發霉), 郁 (濃郁), 辟 (复辟), 占 (占卜). Never
 * rewritten, alone or in a word.
 */
const KEPT_AS_TYPED: ReadonlySet<string> = new Set(
  Array.from("岩准斗征涌划游杰朴涂范伙余凶虱雇霉郁辟占"),
);

const traditionalOnly = new Map<string, boolean>();

/** Traditional only: the reverse conversion has a Simplified form for it. */
function isTraditionalOnly(char: string): boolean {
  const known = traditionalOnly.get(char);
  if (known !== undefined) return known;
  const verdict = toSimplified(char) !== char;
  traditionalOnly.set(char, verdict);
  return verdict;
}

const convertsAlone = new Map<string, boolean>();

/** Converts on its own, without a word to read it in. */
function convertsOnItsOwn(char: string): boolean {
  const known = convertsAlone.get(char);
  if (known !== undefined) return known;
  const verdict = toHongKong(char) !== char;
  convertsAlone.set(char, verdict);
  return verdict;
}

export function toTraditional(text: string): string {
  const converted = toHongKong(text);
  if (converted === text) return text;
  const chars = Array.from(text);
  const out = Array.from(converted);
  // Every conversion here is one character for one; anything else is
  // OpenCC's and is taken whole.
  if (out.length !== chars.length) return converted;

  let hasTraditionalOnly = false;
  let hasSimplifiedOnItsOwn = false;
  let changed = false;
  const result = chars.map((char, index) => {
    if (isTraditionalOnly(char)) {
      hasTraditionalOnly = true;
      return char;
    }
    if (KEPT_AS_TYPED.has(char)) return char;
    if (convertsOnItsOwn(char)) hasSimplifiedOnItsOwn = true;
    if (out[index] !== char) changed = true;
    return out[index];
  });
  // Traditional text, vouched for by a character that is Traditional only,
  // is kept as typed — unless a character that converts on its own shows
  // Simplified was typed too.
  if (hasTraditionalOnly && !hasSimplifiedOnItsOwn) return text;
  return changed ? result.join("") : text;
}
