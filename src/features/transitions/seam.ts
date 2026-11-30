import type { MotherQuestionDraft, TrafficLightResult } from "./types";

/**
 * transitions 私有內部接缝（seam）：不經 index.ts 對外暴露。
 * 生產適配器綁定 Drizzle 事務 + 各領域寫入器 + Better Auth + Next after/revalidatePath；
 * 測試適配器提供寫時複製（copy-on-write）內存事務替身。
 */

export type SessionUser = {
  id: string;
  role: "user" | "admin";
};

export type TargetingState = {
  grade: string | null;
  masteryThreshold: number;
  lightsWindow: number;
  recentGoal: { id: string; goalTopics: string[] } | null;
};

export interface TransitionTx {
  /* Practice & Print Session */
  getMasteryThreshold(userId: string): Promise<number>;
  recordAttemptAndMastery(params: {
    userId: string;
    questionId: string;
    variantId: string | null;
    result: TrafficLightResult;
    source: "screen" | "paper";
    threshold: number;
    now: Date;
  }): Promise<{ streak: number; mastered: boolean; justMastered: boolean }>;
  gradePrintItemAndDeriveDone(params: {
    userId: string;
    sessionId: string;
    questionId: string;
    result: TrafficLightResult;
    now: Date;
  }): Promise<{ found: false } | { found: true; sessionDone: boolean }>;

  /* Settings & Exam Goals */
  getTargetingState(userId: string, todayIso: string): Promise<TargetingState>;
  upsertSettings(
    userId: string,
    patch: {
      grade: string | null;
      masteryThreshold: number;
      lightsWindow: number;
    },
    now: Date,
  ): Promise<void>;
  replayMasteryForUser(userId: string, threshold: number): Promise<number>;
  listTopicTagNames(): Promise<ReadonlySet<string>>;
  saveExamGoal(params: {
    userId: string;
    goalId: string | null;
    name: string;
    date: string;
    goalTopics: string[];
    now: Date;
  }): Promise<{ id: string } | null>;
  deleteExamGoalWithPromotion(params: {
    userId: string;
    goalId: string;
    todayIso: string;
    now: Date;
  }): Promise<{ deleted: boolean }>;
  pinRecentExamGoal(params: {
    userId: string;
    goalId: string;
    now: Date;
  }): Promise<{ found: boolean }>;

  /* Study Book, Question Bank & Question Extraction Thread */
  resolveBook(
    userId: string,
    bookId: string | undefined,
    createDefaultIfMissing: boolean,
  ): Promise<{ id: string } | null>;
  filterVisibleQuestions(
    userId: string,
    questionIds: string[],
  ): Promise<string[]>;
  insertBookItems(bookId: string, questionIds: string[]): Promise<string[]>;
  deleteBookItem(bookId: string, questionId: string): Promise<boolean>;
  createMotherQuestion(params: {
    userId: string;
    role: "user" | "admin";
    draft: MotherQuestionDraft;
    viaExtraction: boolean;
  }): Promise<{ questionId: string }>;
  appendExtractionThreadLog(params: {
    userId: string;
    bookId: string;
    title: string;
    imageKeys: string[];
  }): Promise<void>;
}

export interface TransitionRouteKeys {
  readonly home: string;
  readonly book: string;
  readonly bank: string;
  readonly admin: string;
  readonly settings: string;
  readonly print: string;
  practiceQuestion(questionId: string): string;
  printSession(sessionId: string): string;
}

export interface TransitionRuntime {
  readonly validGrades: ReadonlySet<string>;
  readonly keys: TransitionRouteKeys;
  getSessionUser(): Promise<SessionUser | null>;
  now(): Date;
  /**
   * 執行單一原子事務：回調返回 `{ commit: true, value }` 時提交；
   * 返回 `{ commit: false, value }` 時回滾全部未提交寫入並原樣返回 `value`；
   * 拋出異常時回滾並向調用方傳遞異常。
   */
  inTransaction<Out extends { commit: boolean; value: unknown }>(
    run: (tx: TransitionTx) => Promise<Out>,
  ): Promise<Out["value"]>;
  revalidatePaths(paths: readonly string[]): void;
  scheduleAfter(task: () => Promise<void>): void;
  recomputeRecommendations(userId: string): Promise<void>;
  appendRecoClick(userId: string, questionIds: string[]): Promise<void>;
  logError(message: string, error: unknown): void;
}
