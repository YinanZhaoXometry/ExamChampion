/**
 * The printed form of a hint (phase 4, spec Implementation Decisions; RULE-4
 * by construction). A recall Sheet asks the child to write each 生字詞 on
 * it, so every character those 生字詞 contain prints as □ inside a hint.
 * Walked by character, not UTF-16 unit, so a character outside the Basic
 * Multilingual Plane counts as one.
 */
export const BLANK = "□";

export function printedHint(hint: string, askedTexts: string[]): string {
  const asked = new Set(askedTexts.flatMap((text) => Array.from(text)));
  return Array.from(hint)
    .map((char) => (asked.has(char) ? BLANK : char))
    .join("");
}
