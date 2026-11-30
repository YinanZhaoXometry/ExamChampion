import { DEFAULT_BOOK_NAME } from "@/features/book/constants";
import {
  computeNextMastery,
  recomputeMasteryFromAttempts,
  type MasteryState,
} from "@/features/practice/mastery";
import {
  DEFAULT_LIGHTS_WINDOW,
  DEFAULT_MASTERY_THRESHOLD,
  GRADES,
} from "@/features/settings/constants";

import type {
  SessionUser,
  TransitionRuntime,
  TransitionTx,
} from "../seam";
import type { TrafficLightResult } from "../types";

/**
 * Vitest 內存事務適配器（零 env / 零數據庫 / 零 Next 運行時依賴）：
 * - 以 structuredClone 寫時複製快照模擬真實數據庫事務的原子提交與回滾；
 * - 直接復用 `practice/mastery.ts` 的真實狀態機純函數；
 * - 暴露 `flushAfter()`、失效路徑、重算計數與錯誤注入鈎子，供測試在公共接口層斷言。
 */

export type MemoryQuestion = {
  id: string;
  title: string;
  bodyMd: string;
  answerMd: string;
  analysisMd: string | null;
  visibility: "private" | "public";
  origin: "official" | "community" | "ai";
  uploaderId: string;
  status: "active" | "removed";
  tagIds: string[];
};

export type MemoryAttempt = {
  userId: string;
  questionId: string;
  variantId: string | null;
  result: TrafficLightResult;
  source: "screen" | "paper";
  createdAt: Date;
};

export type MemoryGoal = {
  id: string;
  userId: string;
  name: string;
  date: string;
  goalTopics: string[];
  isRecent: boolean;
  createdAt: Date;
};

export type MemoryPrintSession = {
  id: string;
  userId: string;
  status: "pending" | "done";
  items: Array<{
    questionId: string;
    result: TrafficLightResult | null;
    gradedAt: Date | null;
  }>;
};

export type MemoryAgentMessage = {
  userId: string;
  bookId: string;
  role: "user" | "assistant";
  contentMd: string;
  imageKeys: string[];
};

export type MemoryState = {
  questions: MemoryQuestion[];
  topicTags: string[];
  settings: Record<
    string,
    { grade: string | null; masteryThreshold: number; lightsWindow: number }
  >;
  attempts: MemoryAttempt[];
  mastery: Record<string, MasteryState>; // key: `${userId}:${questionId}`
  goals: MemoryGoal[];
  books: Array<{ id: string; userId: string; name: string }>;
  bookItems: Array<{ bookId: string; questionId: string }>;
  printSessions: MemoryPrintSession[];
  agentMessages: MemoryAgentMessage[];
};

export type MemoryFaults = {
  failOnTxMethod?: keyof TransitionTx;
  failRecompute?: boolean;
  failTelemetry?: boolean;
};

export function createMemoryTransitionHarness(seed?: {
  sessionUser?: SessionUser | null;
  now?: Date;
  initial?: Partial<MemoryState>;
}) {
  let sessionUser: SessionUser | null =
    seed?.sessionUser === undefined
      ? { id: "11111111-1111-4111-8111-111111111111", role: "user" }
      : seed.sessionUser;
  let currentNow = seed?.now ?? new Date("2026-11-28T09:00:00.000Z");
  let idSeq = 1;

  const nextUuid = () => {
    const hex = (idSeq++).toString(16).padStart(12, "0");
    return `00000000-0000-4000-8000-${hex}`;
  };

  let state: MemoryState = {
    questions: seed?.initial?.questions ?? [],
    topicTags: seed?.initial?.topicTags ?? ["雞兔同籠", "行程問題", "數論·餘數"],
    settings: seed?.initial?.settings ?? {},
    attempts: seed?.initial?.attempts ?? [],
    mastery: seed?.initial?.mastery ?? {},
    goals: seed?.initial?.goals ?? [],
    books: seed?.initial?.books ?? [],
    bookItems: seed?.initial?.bookItems ?? [],
    printSessions: seed?.initial?.printSessions ?? [],
    agentMessages: seed?.initial?.agentMessages ?? [],
  };

  const revalidatedBatches: string[][] = [];
  const recomputeCalls: string[] = [];
  const clickEvents: Array<{ userId: string; questionIds: string[] }> = [];
  const loggedErrors: Array<{ message: string; error: unknown }> = [];
  const afterQueue: Array<() => Promise<void>> = [];
  let faults: MemoryFaults = {};

  function buildTx(working: MemoryState): TransitionTx {
    const guardFault = (method: keyof TransitionTx) => {
      if (faults.failOnTxMethod === method) {
        throw new Error(`Injected tx failure on ${method}`);
      }
    };

    const listUserGoalsSorted = (userId: string) =>
      working.goals
        .filter((g) => g.userId === userId)
        .sort((a, b) =>
          a.date !== b.date
            ? a.date.localeCompare(b.date)
            : a.createdAt.getTime() - b.createdAt.getTime(),
        );

    return {
      async getMasteryThreshold(userId) {
        guardFault("getMasteryThreshold");
        return (
          working.settings[userId]?.masteryThreshold ??
          DEFAULT_MASTERY_THRESHOLD
        );
      },
      async recordAttemptAndMastery(params) {
        guardFault("recordAttemptAndMastery");
        const qExists = working.questions.some(
          (q) => q.id === params.questionId,
        );
        if (!qExists) {
          throw new Error("FK violation: question does not exist");
        }
        const key = `${params.userId}:${params.questionId}`;
        const prev = working.mastery[key] ?? null;
        const next = computeNextMastery(
          prev,
          params.result,
          params.threshold,
          params.now,
        );
        working.attempts.push({
          userId: params.userId,
          questionId: params.questionId,
          variantId: params.variantId,
          result: params.result,
          source: params.source,
          createdAt: params.now,
        });
        working.mastery[key] = next;
        const wasMastered = prev?.mastered ?? false;
        return {
          streak: next.streak,
          mastered: next.mastered,
          justMastered: next.mastered && !wasMastered,
        };
      },
      async gradePrintItemAndDeriveDone(params) {
        guardFault("gradePrintItemAndDeriveDone");
        const session = working.printSessions.find(
          (s) => s.id === params.sessionId && s.userId === params.userId,
        );
        if (!session) return { found: false };
        const item = session.items.find(
          (i) => i.questionId === params.questionId,
        );
        if (!item) return { found: false };
        item.result = params.result;
        item.gradedAt = params.now;
        const remaining = session.items.some((i) => i.result === null);
        let sessionDone = false;
        if (!remaining) {
          session.status = "done";
          sessionDone = true;
        }
        return { found: true, sessionDone };
      },
      async getTargetingState(userId, todayIso) {
        guardFault("getTargetingState");
        const s = working.settings[userId] ?? {
          grade: null,
          masteryThreshold: DEFAULT_MASTERY_THRESHOLD,
          lightsWindow: DEFAULT_LIGHTS_WINDOW,
        };
        const goals = listUserGoalsSorted(userId);
        const recent =
          goals.find((g) => g.isRecent) ??
          goals.find((g) => g.date >= todayIso) ??
          goals[goals.length - 1] ??
          null;
        return {
          grade: s.grade,
          masteryThreshold: s.masteryThreshold,
          lightsWindow: s.lightsWindow,
          recentGoal: recent
            ? { id: recent.id, goalTopics: [...recent.goalTopics] }
            : null,
        };
      },
      async upsertSettings(userId, patch) {
        guardFault("upsertSettings");
        working.settings[userId] = { ...patch };
      },
      async replayMasteryForUser(userId, threshold) {
        guardFault("replayMasteryForUser");
        const userAttempts = working.attempts
          .filter((a) => a.userId === userId)
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
        const rebuilt = recomputeMasteryFromAttempts(
          userId,
          userAttempts,
          threshold,
        );
        for (const [questionId, mState] of rebuilt) {
          working.mastery[`${userId}:${questionId}`] = mState;
        }
        return rebuilt.size;
      },
      async listTopicTagNames() {
        guardFault("listTopicTagNames");
        return new Set(working.topicTags);
      },
      async saveExamGoal(params) {
        guardFault("saveExamGoal");
        if (params.goalId === null) {
          const existing = listUserGoalsSorted(params.userId);
          const id = nextUuid();
          working.goals.push({
            id,
            userId: params.userId,
            name: params.name,
            date: params.date,
            goalTopics: [...params.goalTopics],
            isRecent: existing.length === 0,
            createdAt: params.now,
          });
          return { id };
        }
        const target = working.goals.find(
          (g) => g.id === params.goalId && g.userId === params.userId,
        );
        if (!target) return null;
        target.name = params.name;
        target.date = params.date;
        target.goalTopics = [...params.goalTopics];
        return { id: target.id };
      },
      async deleteExamGoalWithPromotion(params) {
        guardFault("deleteExamGoalWithPromotion");
        const idx = working.goals.findIndex(
          (g) => g.id === params.goalId && g.userId === params.userId,
        );
        if (idx === -1) return { deleted: false };
        const [removed] = working.goals.splice(idx, 1);
        if (removed?.isRecent) {
          const rest = listUserGoalsSorted(params.userId);
          const promoted =
            rest.find((g) => g.date >= params.todayIso) ??
            rest[rest.length - 1];
          if (promoted) promoted.isRecent = true;
        }
        return { deleted: true };
      },
      async pinRecentExamGoal(params) {
        guardFault("pinRecentExamGoal");
        const target = working.goals.find(
          (g) => g.id === params.goalId && g.userId === params.userId,
        );
        if (!target) return { found: false };
        for (const g of working.goals) {
          if (g.userId === params.userId) g.isRecent = false;
        }
        target.isRecent = true;
        return { found: true };
      },
      async resolveBook(userId, bookId, createDefaultIfMissing) {
        guardFault("resolveBook");
        if (bookId) {
          const b = working.books.find(
            (x) => x.id === bookId && x.userId === userId,
          );
          return b ? { id: b.id } : null;
        }
        const existing = working.books.find(
          (x) => x.userId === userId && x.name === DEFAULT_BOOK_NAME,
        );
        if (existing) return { id: existing.id };
        if (!createDefaultIfMissing) return null;
        const created = {
          id: nextUuid(),
          userId,
          name: DEFAULT_BOOK_NAME,
        };
        working.books.push(created);
        return { id: created.id };
      },
      async filterVisibleQuestions(userId, questionIds) {
        guardFault("filterVisibleQuestions");
        const unique = [...new Set(questionIds)];
        return unique.filter((id) =>
          working.questions.some(
            (q) =>
              q.id === id &&
              q.status === "active" &&
              (q.visibility === "public" || q.uploaderId === userId),
          ),
        );
      },
      async insertBookItems(bookId, questionIds) {
        guardFault("insertBookItems");
        const inserted: string[] = [];
        for (const qId of questionIds) {
          const exists = working.bookItems.some(
            (bi) => bi.bookId === bookId && bi.questionId === qId,
          );
          if (!exists) {
            working.bookItems.push({ bookId, questionId: qId });
            inserted.push(qId);
          }
        }
        return inserted;
      },
      async deleteBookItem(bookId, questionId) {
        guardFault("deleteBookItem");
        const idx = working.bookItems.findIndex(
          (bi) => bi.bookId === bookId && bi.questionId === questionId,
        );
        if (idx === -1) return false;
        working.bookItems.splice(idx, 1);
        return true;
      },
      async createMotherQuestion({ userId, role, draft, viaExtraction }) {
        guardFault("createMotherQuestion");
        const id = nextUuid();
        working.questions.push({
          id,
          title: draft.title,
          bodyMd: draft.bodyMd,
          answerMd: draft.answerMd,
          analysisMd: draft.analysisMd ?? null,
          visibility: draft.share ?? "private",
          origin: viaExtraction
            ? "ai"
            : role === "admin"
              ? "official"
              : "community",
          uploaderId: userId,
          status: "active",
          tagIds: [...(draft.tagIds ?? [])],
        });
        return { questionId: id };
      },
      async appendExtractionThreadLog({ userId, bookId, title, imageKeys }) {
        guardFault("appendExtractionThreadLog");
        working.agentMessages.push(
          {
            userId,
            bookId,
            role: "user",
            contentMd: "📷 上傳圖片識題，請提取數學題",
            imageKeys: [...imageKeys],
          },
          {
            userId,
            bookId,
            role: "assistant",
            contentMd: `已從圖片提取《${title}》，經你確認收錄進學習本。`,
            imageKeys: [],
          },
        );
      },
    };
  }

  const runtime: TransitionRuntime = {
    validGrades: new Set<string>(GRADES),
    keys: {
      home: "/math",
      book: "/math/book",
      bank: "/math/bank",
      admin: "/admin",
      settings: "/math/settings",
      print: "/math/print",
      practiceQuestion: (id) => `/math/practice/${id}`,
      printSession: (id) => `/math/print/${id}`,
    },
    async getSessionUser() {
      return sessionUser;
    },
    now() {
      return currentNow;
    },
    async inTransaction<Out extends { commit: boolean; value: unknown }>(
      run: (tx: TransitionTx) => Promise<Out>,
    ): Promise<Out["value"]> {
      const snapshot = structuredClone(state);
      const out = await run(buildTx(snapshot));
      if (out.commit) {
        state = snapshot;
      }
      return out.value as Out["value"];
    },
    revalidatePaths(paths) {
      revalidatedBatches.push([...paths]);
    },
    scheduleAfter(task) {
      afterQueue.push(task);
    },
    async recomputeRecommendations(userId) {
      if (faults.failRecompute) {
        throw new Error("Injected LLM/DB recompute failure");
      }
      recomputeCalls.push(userId);
    },
    async appendRecoClick(userId, questionIds) {
      if (faults.failTelemetry) {
        throw new Error("Injected click telemetry failure");
      }
      clickEvents.push({ userId, questionIds: [...questionIds] });
    },
    logError(message, error) {
      loggedErrors.push({ message, error });
    },
  };

  return {
    runtime,
    get state() {
      return state;
    },
    revalidatedBatches,
    recomputeCalls,
    clickEvents,
    loggedErrors,
    get pendingAfterCount() {
      return afterQueue.length;
    },
    setSessionUser(next: SessionUser | null) {
      sessionUser = next;
    },
    setNow(next: Date) {
      currentNow = next;
    },
    setFaults(next: MemoryFaults) {
      faults = next;
    },
    async flushAfter() {
      while (afterQueue.length > 0) {
        const job = afterQueue.shift()!;
        await job();
      }
    },
  };
}
