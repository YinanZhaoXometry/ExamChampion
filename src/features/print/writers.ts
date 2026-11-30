import { and, eq, isNull } from "drizzle-orm";

import type { DbExecutor } from "@/db";

import { printSessionItems, printSessions } from "./schema";

/**
 * print 領域寫入器（AD-3 / AD-8）：非 "use server" 純服務端寫入核。
 * 在與 practice.recordAttemptInTx 相同的事務內完成：
 * 1) 校驗 (sessionId, questionId, userId) 歸屬；
 * 2) 覆寫 print_session_items.result / graded_at；
 * 3) 派生完成態（全部題目已批改 → print_sessions.status = 'done'）。
 */
export async function gradePrintSessionItemInTx(
  tx: DbExecutor,
  params: {
    userId: string;
    sessionId: string;
    questionId: string;
    result: "G" | "R";
    now: Date;
  },
): Promise<{ found: false } | { found: true; sessionDone: boolean }> {
  const { userId, sessionId, questionId, result, now } = params;

  const [item] = await tx
    .select({ id: printSessionItems.id })
    .from(printSessionItems)
    .innerJoin(
      printSessions,
      eq(printSessionItems.sessionId, printSessions.id),
    )
    .where(
      and(
        eq(printSessionItems.sessionId, sessionId),
        eq(printSessionItems.questionId, questionId),
        eq(printSessions.userId, userId),
      ),
    )
    .limit(1);

  if (!item) return { found: false };

  await tx
    .update(printSessionItems)
    .set({ result, gradedAt: now })
    .where(eq(printSessionItems.id, item.id));

  const [remaining] = await tx
    .select({ id: printSessionItems.id })
    .from(printSessionItems)
    .where(
      and(
        eq(printSessionItems.sessionId, sessionId),
        isNull(printSessionItems.result),
      ),
    )
    .limit(1);

  let sessionDone = false;
  if (!remaining) {
    await tx
      .update(printSessions)
      .set({ status: "done" })
      .where(eq(printSessions.id, sessionId));
    sessionDone = true;
  }

  return { found: true, sessionDone };
}
