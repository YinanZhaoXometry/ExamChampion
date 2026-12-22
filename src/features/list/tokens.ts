/**
 * A pasted block splits on newlines and spaces; empty segments vanish.
 *
 * On its own (phase 14): the paste dialog's word count reads this on the
 * client, and entries.ts now carries the Simplified-to-Traditional converter,
 * whose dictionaries stay on the server. traditional.test.ts keeps this file
 * free of both.
 */
export function parseTokens(raw: string): string[] {
  return raw
    .split(/[\n\s]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0);
}
