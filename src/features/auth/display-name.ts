/**
 * What the 題庫 shows as an uploader's name (phase 6; FR-36 of the 數學 PRD,
 * docs/math-champion/), and what the user corner shows for the signed-in
 * user (phase 7 issue 01; ux-app-shell User corner). Pure: the browser may
 * import this file.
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

/**
 * The user corner is the user's own, so there the address is shown rather
 * than 匿名: the name Google sent, else the email address.
 */
export function cornerName(user: { name: string; email: string }): string {
  return user.name !== "" && !user.name.includes("@") ? user.name : user.email;
}
