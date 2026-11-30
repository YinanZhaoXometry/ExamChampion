import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";

import { db, type DbTx } from "@/db";
import { appendThreadMessages } from "@/features/agent";
import {
  filterVisibleQuestionIdsInTx,
  insertMotherQuestionInTx,
  listTopicTagNamesInTx,
  revalidateKeys as bankKeys,
} from "@/features/bank";
import {
  deleteBookItemInTx,
  insertBookItemsInTx,
  resolveBookInTx,
  revalidateKeys as bookKeys,
} from "@/features/book";
import {
  appendRecoEvents,
  deleteExamGoalInTx,
  getEffectiveRecentGoalInTx,
  pinRecentExamGoalInTx,
  recomputeRecommendations,
  revalidateKeys as goalKeys,
  saveExamGoalInTx,
} from "@/features/goals";
import {
  recordAttemptInTx,
  replayMasteryInTx,
  revalidateKeys as practiceKeys,
} from "@/features/practice";
import {
  gradePrintSessionItemInTx,
  revalidateKeys as printKeys,
} from "@/features/print";
import {
  GRADES,
  getUserSettingsInTx,
  revalidateKeys as settingsKeys,
  upsertUserSettingsInTx,
} from "@/features/settings";
import { auth } from "@/features/auth";

import type { TransitionRuntime, TransitionTx } from "../seam";

/**
 * 生產環境適配器（AD-3 / AD-4 / AD-8 / AD-9 / AD-11 / AD-12）：
 * - 僅經各 feature 的 `index.ts` 導出面調用領域事務寫入器，不直連任何表 schema；
 * - 以 RollbackSentinel 確保當 `run(tx)` 返回 `{ commit: false }` 時 Postgres 執行真回滾。
 */

class RollbackSentinel<T> {
  constructor(readonly value: T) {}
}

function bindDrizzleTx(tx: DbTx): TransitionTx {
  return {
    async getMasteryThreshold(userId) {
      const s = await getUserSettingsInTx(tx, userId);
      return s.masteryThreshold;
    },
    recordAttemptAndMastery(params) {
      return recordAttemptInTx(tx, params);
    },
    gradePrintItemAndDeriveDone(params) {
      return gradePrintSessionItemInTx(tx, params);
    },
    async getTargetingState(userId, todayIso) {
      const [settings, recentGoal] = await Promise.all([
        getUserSettingsInTx(tx, userId),
        getEffectiveRecentGoalInTx(tx, userId, todayIso),
      ]);
      return {
        grade: settings.grade,
        masteryThreshold: settings.masteryThreshold,
        lightsWindow: settings.lightsWindow,
        recentGoal,
      };
    },
    upsertSettings(userId, patch, now) {
      return upsertUserSettingsInTx(tx, userId, patch, now);
    },
    replayMasteryForUser(userId, threshold) {
      return replayMasteryInTx(tx, userId, threshold);
    },
    listTopicTagNames() {
      return listTopicTagNamesInTx(tx);
    },
    saveExamGoal(params) {
      return saveExamGoalInTx(tx, params);
    },
    deleteExamGoalWithPromotion(params) {
      return deleteExamGoalInTx(tx, params);
    },
    pinRecentExamGoal(params) {
      return pinRecentExamGoalInTx(tx, params);
    },
    resolveBook(userId, bookId, createDefaultIfMissing) {
      return resolveBookInTx(tx, userId, bookId, createDefaultIfMissing);
    },
    filterVisibleQuestions(userId, questionIds) {
      return filterVisibleQuestionIdsInTx(tx, userId, questionIds);
    },
    insertBookItems(bookId, questionIds) {
      return insertBookItemsInTx(tx, bookId, questionIds);
    },
    deleteBookItem(bookId, questionId) {
      return deleteBookItemInTx(tx, bookId, questionId);
    },
    createMotherQuestion({ userId, role, draft, viaExtraction }) {
      return insertMotherQuestionInTx(tx, {
        userId,
        role,
        title: draft.title,
        bodyMd: draft.bodyMd,
        answerMd: draft.answerMd,
        analysisMd: draft.analysisMd,
        tagIds: draft.tagIds,
        visibility: draft.share ?? "private",
        viaExtraction,
      });
    },
    appendExtractionThreadLog({ userId, bookId, title, imageKeys }) {
      return appendThreadMessages(
        userId,
        bookId,
        [
          {
            role: "user",
            contentMd: "📷 上傳圖片識題，請提取數學題",
            imageKeys,
          },
          {
            role: "assistant",
            contentMd: `已從圖片提取《${title}》，經你確認收錄進學習本。`,
          },
        ],
        tx,
      );
    },
  };
}

export const productionAdapter: TransitionRuntime = {
  validGrades: new Set<string>(GRADES),
  keys: {
    home: goalKeys.home,
    book: bookKeys.book,
    bank: bankKeys.bank,
    admin: bankKeys.admin,
    settings: settingsKeys.settings,
    print: printKeys.print,
    practiceQuestion: (questionId) => practiceKeys.practiceQuestion(questionId),
    printSession: (sessionId) => printKeys.printSession(sessionId),
  },
  async getSessionUser() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return null;
    return {
      id: session.user.id,
      role: session.user.role === "admin" ? "admin" : "user",
    };
  },
  now() {
    return new Date();
  },
  async inTransaction<Out extends { commit: boolean; value: unknown }>(
    run: (tx: TransitionTx) => Promise<Out>,
  ): Promise<Out["value"]> {
    try {
      return await db.transaction(async (drizzleTx) => {
        const out = await run(bindDrizzleTx(drizzleTx));
        if (!out.commit) {
          throw new RollbackSentinel(out.value);
        }
        return out.value as Out["value"];
      });
    } catch (err) {
      if (err instanceof RollbackSentinel) {
        return err.value as Out["value"];
      }
      throw err;
    }
  },
  revalidatePaths(paths) {
    for (const p of paths) {
      revalidatePath(p);
    }
  },
  scheduleAfter(task) {
    after(task);
  },
  recomputeRecommendations(userId) {
    return recomputeRecommendations(userId);
  },
  appendRecoClick(userId, questionIds) {
    return appendRecoEvents(userId, questionIds, "click");
  },
  logError(message, error) {
    console.error(message, error);
  },
};
