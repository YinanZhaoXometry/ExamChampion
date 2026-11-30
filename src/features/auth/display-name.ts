/**
 * What the 題庫 shows as an uploader's name (phase 6; FR-36 of the 數學 PRD,
 * docs/math-champion/). Pure: the browser may import this file.
 */

/** What a user who has no name of their own is called. */
export const ANONYMOUS_NAME = "匿名";

/**
 * The app's own card asks for no name, so for an email sign-up the library's
 * required name is the email address. An address is never shown: a name that
 * is one reads as Anonymous.
 */
export function shownName(name: string): string {
  return name.includes("@") ? ANONYMOUS_NAME : name;
}
