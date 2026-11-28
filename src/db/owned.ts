import { sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

/**
 * One row of a table that has an id and a user, narrowed to that user
 * (stage-2 PRD FR-14, RULE-5). Another user's id matches nothing: a screen
 * then shows its not-found state and an action answers `not_found`, and
 * neither ever says whose the row is.
 */
/** What an action answers when the id named is not the signed-in user's. */
export type NotFound = { ok: false; reason: "not_found" };

export function ownedRow(
  table: { id: AnyPgColumn; userId: AnyPgColumn },
  id: string,
  userId: string,
): SQL {
  return sql`${table.id} = ${id} and ${table.userId} = ${userId}`;
}
