/**
 * The printed form of a hint (phase 4, spec Implementation Decisions; RULE-4
 * by construction). A recall Sheet asks the child to write each 生字詞 on
 * it, so every character those 生字詞 contain prints as □ inside a hint.
 * Walked by character, not UTF-16 unit, so a character outside the Basic
 * Multilingual Plane counts as one; a character is matched with its
 * compatibility forms, since a reader takes 裏 and U+F9E7 for the same
 * character.
 */
export const BLANK = "□";

/** The character as a reader takes it: compatibility forms folded to one. */
function asRead(char: string): string {
  return char.normalize("NFKC");
}

export function printedHint(hint: string, askedTexts: string[]): string {
  const asked = new Set(askedTexts.flatMap((text) => Array.from(asRead(text))));
  return Array.from(hint)
    .map((char) => {
      const read = asRead(char);
      return Array.from(read).length === 1 && asked.has(read) ? BLANK : char;
    })
    .join("");
}

/**
 * The 單字未有提示 flag (FR-11; UX default: single characters only): a word's
 * pinyin usually names it by itself, a single character's often does not.
 */
export function needsHint(text: string, hint: string): boolean {
  return Array.from(text).length === 1 && hint.trim() === "";
}

/**
 * The 提示遮掉後沒有字 flag (RULE-4): every character of the hint was one the
 * Sheet asks for, so nothing is left for the child to read. No hint at all
 * is not hidden — nothing was hidden.
 */
export function isFullyHidden(printed: string): boolean {
  if (printed.trim() === "") return false;
  return Array.from(printed).every((char) => char === BLANK || /\s/.test(char));
}

/**
 * The 未有拼音 flag (RULE-4): pinyin-pro has no reading for some characters
 * and passes them through; once those are hidden, the pinyin line shows
 * nothing or a blank where a reading should be. The prompt then needs a
 * hint.
 */
export function isNotAReading(printedPinyin: string): boolean {
  const value = printedPinyin.trim();
  return value === "" || Array.from(value).includes(BLANK);
}
