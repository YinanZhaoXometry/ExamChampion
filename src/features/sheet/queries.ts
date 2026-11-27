import { asc, desc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { printSessionItems, printSessions } from "./schema";
import { shengzi } from "@/features/list/schema";

/** Sessions for /marking: newest first, with item count and grade chips. */
export function listSessions() {
  return db
    .select({
      id: printSessions.id,
      status: printSessions.status,
      createdAt: printSessions.createdAt,
      markedAt: printSessions.markedAt,
      count: sql<number>`count(${printSessionItems.id})::int`,
      grades: sql<
        string
      >`string_agg(distinct ${printSessionItems.grade}::text, '・')`,
    })
    .from(printSessions)
    .leftJoin(printSessionItems, eq(printSessionItems.sessionId, printSessions.id))
    .groupBy(printSessions.id)
    .orderBy(desc(printSessions.createdAt));
}

/**
 * The session's items in print order (the marking view's rows), each with
 * the 生字詞's current state — joined by the snapshot's unique text, so an
 * already-marked session renders the real badges, not stale ones.
 */
export function getSessionItems(sessionId: string) {
  return db
    .select({
      id: printSessionItems.id,
      text: printSessionItems.text,
      pinyin: printSessionItems.pinyin,
      state: shengzi.state,
    })
    .from(printSessionItems)
    .leftJoin(shengzi, eq(shengzi.text, printSessionItems.text))
    .where(eq(printSessionItems.sessionId, sessionId))
    .orderBy(sql`${printSessionItems.itemIndex}::int`);
}

export function getSession(sessionId: string) {
  return db
    .select()
    .from(printSessions)
    .where(eq(printSessions.id, sessionId));
}
