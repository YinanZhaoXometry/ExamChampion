import { z } from "zod";

import type { TargetingState, TransitionRuntime } from "./seam";
import type {
  AttemptInput,
  CurateStudyBookAction,
  CurateStudyBookInput,
  GuidanceOutcome,
  PrintAttemptOutcome,
  RecordAttemptAction,
  ScreenAttemptOutcome,
  TransitionResult,
  UpdateGuidanceAction,
  UpdateGuidanceInput,
} from "./types";

/**
 * Learning Transition 編排引擎（零數據庫 / 零 Next 運行時直接依賴）：
 * 集中承擔：
 * 1) 單次會話身份校驗與入參校驗（含設定收邊、目標日期、考點白名單、圖片鍵歸屬）；
 * 2) 跨領域單一事務組合（Print 批改 + 紅綠燈 + 消滅；設定 + 消滅重放 + 目標；母題創建 + 入本 + 留痕）；
 * 3) 精準變更檢測（TargetingFingerprint 比對與學習本真實增刪集比對，杜絕空轉重算）；
 * 4) 同步路由緩存失效 + 錯誤隔離的 after() 推薦快照重算與點擊埋點。
 */

const BOOK_MAX_BATCH = 100;

const screenAttemptSchema = z.object({
  questionId: z.uuid("questionId 須為 UUID"),
  variantId: z.uuid("variantId 須為 UUID").nullish(),
  result: z.enum(["G", "R"]),
});

const printAttemptSchema = z.object({
  sessionId: z.uuid("sessionId 須為 UUID"),
  questionId: z.uuid("questionId 須為 UUID"),
  result: z.enum(["G", "R"]),
});

const clampInt = (min: number, max: number) =>
  z
    .number()
    .finite()
    .transform((n) => Math.min(max, Math.max(min, Math.round(n))));

const settingsPatchSchema = z.object({
  grade: z.union([z.string(), z.null()]),
  masteryThreshold: clampInt(1, 10),
  lightsWindow: clampInt(5, 10),
});

const goalSaveSchema = z.object({
  op: z.literal("save"),
  goalId: z.uuid("目標 ID 格式不正確").nullish(),
  name: z.string().trim().min(1, "目標名稱不可為空").max(80),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式須為 YYYY-MM-DD")
    .refine((v) => !Number.isNaN(new Date(`${v}T00:00:00`).getTime()), {
      message: "日期無效",
    }),
  goalTopics: z
    .array(z.string().trim().min(1))
    .max(30)
    .optional()
    .transform((arr) => Array.from(new Set(arr ?? []))),
});

const goalDeleteSchema = z.object({
  op: z.literal("delete"),
  goalId: z.uuid("目標 ID 格式不正確"),
});

const goalPinSchema = z.object({
  op: z.literal("pinRecent"),
  goalId: z.uuid("目標 ID 格式不正確"),
});

const examGoalPatchSchema = z.discriminatedUnion("op", [
  goalSaveSchema,
  goalDeleteSchema,
  goalPinSchema,
]);

const updateGuidanceSchema = z
  .object({
    settings: settingsPatchSchema.optional(),
    goal: examGoalPatchSchema.optional(),
  })
  .refine((v) => v.settings !== undefined || v.goal !== undefined, {
    message: "至少提供一項設定或目標變更",
  });

const draftSchema = z.object({
  title: z.string().trim().min(1, "標題不可為空").max(120),
  bodyMd: z.string().trim().min(1, "題幹不可為空"),
  answerMd: z.string().trim().min(1, "答案不可為空"),
  analysisMd: z.string().trim().optional(),
  tagIds: z.array(z.uuid()).max(20).optional(),
  share: z.enum(["private", "public"]).optional(),
});

const studyBookAddSchema = z.object({
  op: z.literal("add"),
  bookId: z.uuid().optional(),
  questionIds: z.array(z.uuid()).min(1, "至少選擇一道題目").max(BOOK_MAX_BATCH),
  fromRecommendation: z.boolean().optional(),
});

const studyBookRemoveSchema = z.object({
  op: z.literal("remove"),
  bookId: z.uuid().optional(),
  questionId: z.uuid(),
});

const studyBookIntakeSchema = z.object({
  op: z.literal("intake"),
  bookId: z.uuid().optional(),
  draft: draftSchema,
  extractionImageKeys: z.array(z.string().min(1)).max(8).optional(),
});

const curateStudyBookSchema = z.discriminatedUnion("op", [
  studyBookAddSchema,
  studyBookRemoveSchema,
  studyBookIntakeSchema,
]);

function targetingFingerprint(state: TargetingState): string {
  const sortedTopics = state.recentGoal
    ? [...state.recentGoal.goalTopics].sort()
    : [];
  return JSON.stringify([
    state.grade,
    state.masteryThreshold,
    state.recentGoal?.id ?? null,
    sortedTopics,
  ]);
}

function dedupePaths(paths: string[]): string[] {
  return Array.from(new Set(paths));
}

function schedulePostCommitEffects(
  rt: TransitionRuntime,
  userId: string,
  opts: {
    recomputeSnapshot: boolean;
    clickQuestionIds?: string[];
  },
): void {
  const clicks = opts.clickQuestionIds ?? [];
  if (!opts.recomputeSnapshot && clicks.length === 0) return;

  rt.scheduleAfter(async () => {
    if (clicks.length > 0) {
      try {
        await rt.appendRecoClick(userId, clicks);
      } catch (err) {
        rt.logError("[transitions] recommendation click telemetry failed:", err);
      }
    }
    if (opts.recomputeSnapshot) {
      try {
        await rt.recomputeRecommendations(userId);
      } catch (err) {
        rt.logError("[transitions] recommendation snapshot recompute failed:", err);
      }
    }
  });
}

export function createTransitions(rt: TransitionRuntime): {
  recordAttempt: RecordAttemptAction;
  updateGuidance: UpdateGuidanceAction;
  curateStudyBook: CurateStudyBookAction;
} {
  async function recordAttemptImpl(
    input: AttemptInput,
  ): Promise<TransitionResult<ScreenAttemptOutcome | PrintAttemptOutcome>> {
    const isPaper = typeof input.sessionId === "string";
    const user = await rt.getSessionUser();
    if (!user) return { ok: false, error: "請先登入" };

    if (isPaper) {
      const parsed = printAttemptSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "批改數據不正確",
        };
      }
      const { sessionId, questionId, result } = parsed.data;
      const now = rt.now();

      try {
        const txOut = await rt.inTransaction(async (tx) => {
          const printRes = await tx.gradePrintItemAndDeriveDone({
            userId: user.id,
            sessionId,
            questionId,
            result,
            now,
          });
          if (!printRes.found) {
            return {
              commit: false,
              value: {
                ok: false as const,
                error: "列印練習或題目不存在",
              },
            };
          }

          const threshold = await tx.getMasteryThreshold(user.id);
          const mastery = await tx.recordAttemptAndMastery({
            userId: user.id,
            questionId,
            variantId: null,
            result,
            source: "paper",
            threshold,
            now,
          });

          return {
            commit: true,
            value: {
              ok: true as const,
              ...mastery,
              threshold,
              sessionDone: printRes.sessionDone,
            },
          };
        });

        if (!txOut.ok) return txOut;

        rt.revalidatePaths(
          dedupePaths([
            rt.keys.print,
            rt.keys.printSession(sessionId),
            rt.keys.book,
            rt.keys.home,
          ]),
        );
        schedulePostCommitEffects(rt, user.id, { recomputeSnapshot: true });
        return txOut;
      } catch (err) {
        rt.logError("[transitions] recordAttempt(paper) failed:", err);
        return { ok: false, error: "批改失敗，請稍後重試" };
      }
    }

    const parsed = screenAttemptSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "作答數據不正確",
      };
    }
    const { questionId, variantId, result } = parsed.data;
    const now = rt.now();

    try {
      const txOut = await rt.inTransaction(async (tx) => {
        const threshold = await tx.getMasteryThreshold(user.id);
        const mastery = await tx.recordAttemptAndMastery({
          userId: user.id,
          questionId,
          variantId: variantId ?? null,
          result,
          source: "screen",
          threshold,
          now,
        });
        return {
          commit: true,
          value: {
            ok: true as const,
            ...mastery,
            threshold,
          },
        };
      });

      rt.revalidatePaths(
        dedupePaths([
          rt.keys.practiceQuestion(questionId),
          rt.keys.book,
          rt.keys.home,
        ]),
      );
      schedulePostCommitEffects(rt, user.id, { recomputeSnapshot: true });
      return txOut;
    } catch (err) {
      rt.logError("[transitions] recordAttempt(screen) failed:", err);
      return { ok: false, error: "題目不存在，無法記錄作答" };
    }
  }

  const updateGuidance: UpdateGuidanceAction = async (
    input: UpdateGuidanceInput,
  ): Promise<TransitionResult<GuidanceOutcome>> => {
    const user = await rt.getSessionUser();
    if (!user) return { ok: false, error: "請先登入" };

    const parsed = updateGuidanceSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "輸入格式不正確",
      };
    }

    const { settings, goal } = parsed.data;
    if (
      settings &&
      settings.grade !== null &&
      !rt.validGrades.has(settings.grade)
    ) {
      return { ok: false, error: "年級設定不正確" };
    }

    const now = rt.now();
    const todayIso = now.toISOString().slice(0, 10);

    if (goal?.op === "save" && goal.date < todayIso) {
      return { ok: false, error: "目標日期不可早於今天" };
    }

    try {
      const txOut = await rt.inTransaction(async (tx) => {
        const before = await tx.getTargetingState(user.id, todayIso);

        let thresholdChanged = false;
        let windowChanged = false;
        if (settings) {
          thresholdChanged =
            before.masteryThreshold !== settings.masteryThreshold;
          windowChanged = before.lightsWindow !== settings.lightsWindow;

          await tx.upsertSettings(user.id, settings, now);
          if (thresholdChanged) {
            await tx.replayMasteryForUser(user.id, settings.masteryThreshold);
          }
        }

        let goalId: string | null = null;
        if (goal) {
          if (goal.op === "save") {
            if (goal.goalTopics.length > 0) {
              const validTopics = await tx.listTopicTagNames();
              const unknown = goal.goalTopics.filter(
                (t) => !validTopics.has(t),
              );
              if (unknown.length > 0) {
                return {
                  commit: false,
                  value: {
                    ok: false as const,
                    error: `未知考點標籤：${unknown.join("、")}`,
                  },
                };
              }
            }

            const saved = await tx.saveExamGoal({
              userId: user.id,
              goalId: goal.goalId ?? null,
              name: goal.name,
              date: goal.date,
              goalTopics: goal.goalTopics,
              now,
            });
            if (!saved) {
              return {
                commit: false,
                value: { ok: false as const, error: "目標不存在" },
              };
            }
            goalId = saved.id;
          } else if (goal.op === "delete") {
            const del = await tx.deleteExamGoalWithPromotion({
              userId: user.id,
              goalId: goal.goalId,
              todayIso,
              now,
            });
            if (!del.deleted) {
              return {
                commit: false,
                value: { ok: false as const, error: "目標不存在" },
              };
            }
            goalId = goal.goalId;
          } else {
            const pinned = await tx.pinRecentExamGoal({
              userId: user.id,
              goalId: goal.goalId,
              now,
            });
            if (!pinned.found) {
              return {
                commit: false,
                value: { ok: false as const, error: "目標不存在" },
              };
            }
            goalId = goal.goalId;
          }
        }

        const after = await tx.getTargetingState(user.id, todayIso);
        const fingerprintChanged =
          targetingFingerprint(before) !== targetingFingerprint(after);

        return {
          commit: true,
          value: {
            ok: true as const,
            goalId,
            fingerprintChanged,
            thresholdChanged,
            windowChanged,
          },
        };
      });

      if (!txOut.ok) return txOut;

      const paths: string[] = [];
      if (settings) paths.push(rt.keys.settings);
      if (txOut.thresholdChanged || txOut.windowChanged) {
        paths.push(rt.keys.book, rt.keys.print);
      }
      if (goal || txOut.fingerprintChanged) {
        paths.push(rt.keys.home);
      }
      rt.revalidatePaths(dedupePaths(paths));

      schedulePostCommitEffects(rt, user.id, {
        recomputeSnapshot: txOut.fingerprintChanged,
      });

      return { ok: true, goalId: txOut.goalId };
    } catch (err) {
      rt.logError("[transitions] updateGuidance failed:", err);
      return { ok: false, error: "儲存失敗，請稍後重試" };
    }
  };

  async function curateStudyBookImpl(
    input: CurateStudyBookInput,
  ): Promise<
    TransitionResult<
      | { bookId: string; added: number }
      | { bookId: string; removed: boolean }
      | { bookId: string; questionId: string }
    >
  > {
    const user = await rt.getSessionUser();
    if (!user) return { ok: false, error: "請先登入" };

    const parsed = curateStudyBookSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "學習本操作數據不正確",
      };
    }

    const cmd = parsed.data;

    if (cmd.op === "add") {
      try {
        const txOut = await rt.inTransaction(async (tx) => {
          const book = await tx.resolveBook(user.id, cmd.bookId, true);
          if (!book) {
            return {
              commit: false,
              value: { ok: false as const, error: "學習本不存在" },
            };
          }

          const visibleIds = await tx.filterVisibleQuestions(
            user.id,
            cmd.questionIds,
          );
          if (visibleIds.length === 0) {
            return {
              commit: false,
              value: { ok: false as const, error: "沒有可導入的題目" },
            };
          }

          const insertedIds = await tx.insertBookItems(book.id, visibleIds);
          return {
            commit: true,
            value: {
              ok: true as const,
              bookId: book.id,
              insertedIds,
            },
          };
        });

        if (!txOut.ok) return txOut;

        const added = txOut.insertedIds.length;
        if (added > 0) {
          rt.revalidatePaths(
            dedupePaths([rt.keys.book, rt.keys.bank, rt.keys.home]),
          );
          schedulePostCommitEffects(rt, user.id, {
            recomputeSnapshot: true,
            clickQuestionIds: cmd.fromRecommendation
              ? txOut.insertedIds
              : undefined,
          });
        }

        return { ok: true, bookId: txOut.bookId, added };
      } catch (err) {
        rt.logError("[transitions] curateStudyBook(add) failed:", err);
        return { ok: false, error: "導入學習本失敗，請重試" };
      }
    }

    if (cmd.op === "remove") {
      try {
        const txOut = await rt.inTransaction(async (tx) => {
          const book = await tx.resolveBook(user.id, cmd.bookId, false);
          if (!book) {
            return {
              commit: false,
              value: { ok: false as const, error: "學習本不存在" },
            };
          }

          const removed = await tx.deleteBookItem(book.id, cmd.questionId);
          return {
            commit: true,
            value: { ok: true as const, bookId: book.id, removed },
          };
        });

        if (!txOut.ok) return txOut;

        if (txOut.removed) {
          rt.revalidatePaths(
            dedupePaths([rt.keys.book, rt.keys.bank, rt.keys.home]),
          );
          schedulePostCommitEffects(rt, user.id, { recomputeSnapshot: true });
        }

        return { ok: true, bookId: txOut.bookId, removed: txOut.removed };
      } catch (err) {
        rt.logError("[transitions] curateStudyBook(remove) failed:", err);
        return { ok: false, error: "移出學習本失敗，請重試" };
      }
    }

    // cmd.op === "intake"
    const extractionKeys = cmd.extractionImageKeys;
    const viaExtraction = extractionKeys !== undefined;
    if (extractionKeys !== undefined) {
      const keyPrefix = `u/${user.id}/`;
      if (
        extractionKeys.some(
          (k) => !k.startsWith(keyPrefix) || k.includes(".."),
        )
      ) {
        return { ok: false, error: "圖片來源無效" };
      }
    }

    try {
      const txOut = await rt.inTransaction(async (tx) => {
        const book = await tx.resolveBook(user.id, cmd.bookId, true);
        if (!book) {
          return {
            commit: false,
            value: { ok: false as const, error: "學習本不存在" },
          };
        }

        const { questionId } = await tx.createMotherQuestion({
          userId: user.id,
          role: user.role,
          draft: cmd.draft,
          viaExtraction,
        });

        await tx.insertBookItems(book.id, [questionId]);

        if (viaExtraction) {
          await tx.appendExtractionThreadLog({
            userId: user.id,
            bookId: book.id,
            title: cmd.draft.title,
            imageKeys: cmd.extractionImageKeys ?? [],
          });
        }

        return {
          commit: true,
          value: { ok: true as const, bookId: book.id, questionId },
        };
      });

      if (!txOut.ok) return txOut;

      const paths = [rt.keys.book, rt.keys.home];
      if (cmd.draft.share === "public") {
        paths.push(rt.keys.bank, rt.keys.admin);
      }
      rt.revalidatePaths(dedupePaths(paths));
      schedulePostCommitEffects(rt, user.id, { recomputeSnapshot: true });

      return {
        ok: true,
        bookId: txOut.bookId,
        questionId: txOut.questionId,
      };
    } catch (err) {
      rt.logError("[transitions] curateStudyBook(intake) failed:", err);
      return {
        ok: false,
        error: viaExtraction
          ? "確認收錄失敗，請重試"
          : "手動錄入失敗，請重試",
      };
    }
  }

  return {
    recordAttempt: recordAttemptImpl as RecordAttemptAction,
    updateGuidance,
    curateStudyBook: curateStudyBookImpl as CurateStudyBookAction,
  };
}
