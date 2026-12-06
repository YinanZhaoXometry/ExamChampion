import { and, desc, eq, isNull, or, sql } from "drizzle-orm";

import { db } from "@/db";
import { ownedRow } from "@/db/owned";
import { sheetItems, sheets } from "./schema";
import { shengzi } from "@/features/list/schema";

/*
 * Every read here is inside one user's Sheets (stage-2 PRD FR-14, RULE-5):
 * a Sheet without a user — one made before users existed and not yet
 * claimed — is nobody's and is returned to nobody.
 */

/**
 * This user's sessions for /marking: newest first, with item count, kind, the
 * grade chips and the words in print order (phase 12 epic 2 issue 02: a card
 * that can be deleted has to say which Sheet it is).
 */
export function listSessions(userId: string) {
  return db
    .select({
      id: sheets.id,
      status: sheets.status,
      kind: sheets.kind,
      createdAt: sheets.createdAt,
      markedAt: sheets.markedAt,
      count: sql<number>`count(${sheetItems.id})::int`,
      grades: sql<
        string
      >`string_agg(distinct ${sheetItems.grade}::text, '・')`,
      texts: sql<
        string | null
      >`string_agg(${sheetItems.text}, ' ' order by ${sheetItems.itemIndex}::int)`,
    })
    .from(sheets)
    .leftJoin(sheetItems, eq(sheetItems.sessionId, sheets.id))
    .where(eq(sheets.userId, userId))
    .groupBy(sheets.id)
    .orderBy(desc(sheets.createdAt));
}

/**
 * The session's items in print order (the marking view's rows and the
 * preview's blocks), each with the 生字詞's current state and hint — joined
 * by the snapshot's text inside the user's List, so an already-marked
 * session renders the real badges, not stale ones, and a recall Sheet
 * prints the hint as it is now (phase 4). The row is reached by the item's
 * 生字詞 id, or by the snapshot text for items made before that link existed,
 * so a text edited after printing still shows its real badge and hint
 * (fix/marking-after-text-edit). The read is scoped by the user on the
 * session itself: another user's session id returns nothing, whatever calls
 * it. shengziId and hint are null when the 生字詞 is gone.
 */
export function getSessionItems(sessionId: string, userId: string) {
  return db
    .select({
      id: sheetItems.id,
      text: sheetItems.text,
      pinyin: sheetItems.pinyin,
      state: shengzi.state,
      shengziId: shengzi.id,
      hint: shengzi.hint,
    })
    .from(sheetItems)
    .innerJoin(
      sheets,
      eq(sheetItems.sessionId, sheets.id),
    )
    .leftJoin(
      shengzi,
      and(
        eq(shengzi.userId, userId),
        or(
          eq(shengzi.id, sheetItems.shengziId),
          and(
            // Items made before the fix carry no id: the snapshot text, unique
            // within the user's rows, still names their 生字詞.
            isNull(sheetItems.shengziId),
            eq(shengzi.text, sheetItems.text),
          ),
        ),
      ),
    )
    .where(
      and(
        eq(sheetItems.sessionId, sessionId),
        eq(sheets.userId, userId),
      ),
    )
    .orderBy(sql`${sheetItems.itemIndex}::int`);
}

/** The session when it is this user's; nothing for another user's id. */
export function getSession(sessionId: string, userId: string) {
  return db
    .select()
    .from(sheets)
    .where(ownedRow(sheets, sessionId, userId));
}
