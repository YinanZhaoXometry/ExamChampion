/**
 * The role column's two values (`user.role`, phase 6). Pure: the browser may
 * import this file. /admin and its actions read the role; so does the page
 * shell's corner, which offers the back office to an admin (phase 7).
 */

export type UserRole = "user" | "admin";

/** The column's string, narrowed: anything but "admin" is a plain user. */
export function toRole(role: string): UserRole {
  return role === "admin" ? "admin" : "user";
}
