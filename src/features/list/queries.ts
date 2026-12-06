import { and, asc, eq, isNotNull, lte } from "drizzle-orm";

import { db } from "@/db";
import { shengzi } from "./schema";

/**
 * Reads for the List screen, each inside one user's List (stage-2 PRD
 * FR-14): a row without a user — one made before users existed and not yet
 * claimed — is nobody's and is returned to nobody. Order for the List:
 * school grade order, then oldest first; grouping by 年級 happens in the
 * view.
 */
export function listShengzi(userId: string) {
  return db
    .select()
    .from(shengzi)
    .where(eq(shengzi.userId, userId))
    .orderBy(asc(shengzi.grade), asc(shengzi.createdAt));
}

/**
 * The 生字詞 the picker offers: this user's rows that are still 未會, in the
 * List's order — school grade order, then oldest first — so 一鍵選字 (phase 12
 * issue 03) takes the words in the order the 字庫 shows them.
 */
export function listNotKnownShengzi(userId: string) {
  return db
    .select({ id: shengzi.id, text: shengzi.text, grade: shengzi.grade })
    .from(shengzi)
    .where(and(eq(shengzi.userId, userId), eq(shengzi.state, "not_known")))
    .orderBy(asc(shengzi.grade), asc(shengzi.createdAt));
}

/**
 * The 生字詞 a 默寫 Sheet offers to check (phase 11): this user's 已會 words
 * whose review is due — 待複習. `now` is the same clock reading the picker
 * shows, and planSession asks it again on the save with its own.
 */
export function listDueForReviewShengzi(userId: string, now: Date) {
  return db
    .select({ id: shengzi.id, text: shengzi.text, grade: shengzi.grade })
    .from(shengzi)
    .where(
      and(
        eq(shengzi.userId, userId),
        eq(shengzi.state, "known"),
        isNotNull(shengzi.nextReviewAt),
        lte(shengzi.nextReviewAt, now),
      ),
    )
    .orderBy(asc(shengzi.grade), asc(shengzi.createdAt));
}
