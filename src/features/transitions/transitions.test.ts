import { describe, expect, it } from "vitest";

import { createMemoryTransitionHarness } from "./adapters/memory";
import { createTransitions } from "./engine";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const Q1 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const Q2 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const Q3 = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3";
const SESS_1 = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
const BOOK_A = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";

function seedQuestion(
  id: string,
  opts?: {
    visibility?: "private" | "public";
    uploaderId?: string;
    status?: "active" | "removed";
  },
) {
  return {
    id,
    title: `題目 ${id.slice(-1)}`,
    bodyMd: "今有雉兔同籠，上有三十五頭，下有九十四足。",
    answerMd: "雉 23，兔 12",
    analysisMd: null,
    visibility: opts?.visibility ?? "public",
    origin: "official" as const,
    uploaderId: opts?.uploaderId ?? USER_A,
    status: opts?.status ?? "active",
    tagIds: [],
  };
}

describe("Learning Transitions (createTransitions)", () => {
  describe("authentication boundary", () => {
    it("rejects unauthenticated callers across all three entry points without mutating state or scheduling background effects", async () => {
      const harness = createMemoryTransitionHarness({
        sessionUser: null,
        initial: { questions: [seedQuestion(Q1)] },
      });
      const transitions = createTransitions(harness.runtime);

      const r1 = await transitions.recordAttempt({
        questionId: Q1,
        result: "G",
      });
      const r2 = await transitions.updateGuidance({
        settings: {
          grade: "P4",
          masteryThreshold: 5,
          lightsWindow: 10,
        },
      });
      const r3 = await transitions.curateStudyBook({
        op: "add",
        questionIds: [Q1],
      });

      expect(r1).toEqual({ ok: false, error: "請先登入" });
      expect(r2).toEqual({ ok: false, error: "請先登入" });
      expect(r3).toEqual({ ok: false, error: "請先登入" });
      expect(harness.revalidatedBatches).toEqual([]);
      expect(harness.pendingAfterCount).toBe(0);
    });
  });

  describe("recordAttempt — screen & Print Session grading", () => {
    it("appends screen Traffic Lights, reaches Mastery at user threshold, revalidates practice/book/home, and schedules deferred snapshot recompute", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [seedQuestion(Q1)],
          settings: {
            [USER_A]: {
              grade: "P4",
              masteryThreshold: 2,
              lightsWindow: 10,
            },
          },
        },
      });
      const transitions = createTransitions(harness.runtime);

      const first = await transitions.recordAttempt({
        questionId: Q1,
        result: "G",
      });
      expect(first).toEqual({
        ok: true,
        streak: 1,
        mastered: false,
        justMastered: false,
        threshold: 2,
      });

      const second = await transitions.recordAttempt({
        questionId: Q1,
        result: "G",
      });
      expect(second).toEqual({
        ok: true,
        streak: 2,
        mastered: true,
        justMastered: true,
        threshold: 2,
      });

      expect(harness.state.attempts).toHaveLength(2);
      expect(harness.state.attempts.every((a) => a.source === "screen")).toBe(
        true,
      );
      expect(harness.revalidatedBatches).toEqual([
        [`/math/practice/${Q1}`, "/math/book", "/math"],
        [`/math/practice/${Q1}`, "/math/book", "/math"],
      ]);

      expect(harness.recomputeCalls).toEqual([]);
      await harness.flushAfter();
      expect(harness.recomputeCalls).toEqual([USER_A, USER_A]);
    });

    it("grades Print Session items atomically with Traffic Lights & Mastery, flips sessionDone on final item, and triggers Recommendation Snapshot recompute", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [seedQuestion(Q1), seedQuestion(Q2)],
          printSessions: [
            {
              id: SESS_1,
              userId: USER_A,
              status: "pending",
              items: [
                { questionId: Q1, result: null, gradedAt: null },
                { questionId: Q2, result: null, gradedAt: null },
              ],
            },
          ],
        },
      });
      const transitions = createTransitions(harness.runtime);

      const first = await transitions.recordAttempt({
        sessionId: SESS_1,
        questionId: Q1,
        result: "R",
      });
      expect(first).toEqual({
        ok: true,
        streak: 0,
        mastered: false,
        justMastered: false,
        threshold: 3,
        sessionDone: false,
      });
      expect(harness.state.printSessions[0]?.status).toBe("pending");

      const second = await transitions.recordAttempt({
        sessionId: SESS_1,
        questionId: Q2,
        result: "G",
      });
      expect(second).toEqual({
        ok: true,
        streak: 1,
        mastered: false,
        justMastered: false,
        threshold: 3,
        sessionDone: true,
      });
      expect(harness.state.printSessions[0]?.status).toBe("done");
      expect(
        harness.state.attempts.map((a) => ({
          q: a.questionId,
          r: a.result,
          s: a.source,
        })),
      ).toEqual([
        { q: Q1, r: "R", s: "paper" },
        { q: Q2, r: "G", s: "paper" },
      ]);
      expect(harness.revalidatedBatches[0]).toEqual([
        "/math/print",
        `/math/print/${SESS_1}`,
        "/math/book",
        "/math",
      ]);

      await harness.flushAfter();
      expect(harness.recomputeCalls).toEqual([USER_A, USER_A]);
    });

    it("rolls back Print Session item grade when Traffic Light / Mastery write throws mid-transaction", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [seedQuestion(Q1)],
          printSessions: [
            {
              id: SESS_1,
              userId: USER_A,
              status: "pending",
              items: [{ questionId: Q1, result: null, gradedAt: null }],
            },
          ],
        },
      });
      harness.setFaults({ failOnTxMethod: "recordAttemptAndMastery" });
      const transitions = createTransitions(harness.runtime);

      const res = await transitions.recordAttempt({
        sessionId: SESS_1,
        questionId: Q1,
        result: "G",
      });

      expect(res).toEqual({ ok: false, error: "批改失敗，請稍後重試" });
      expect(harness.state.printSessions[0]?.items[0]?.result).toBeNull();
      expect(harness.state.printSessions[0]?.status).toBe("pending");
      expect(harness.state.attempts).toHaveLength(0);
      expect(harness.revalidatedBatches).toEqual([]);
      expect(harness.pendingAfterCount).toBe(0);
    });

    it("rejects foreign Print Session ownership without side effects", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [seedQuestion(Q1)],
          printSessions: [
            {
              id: SESS_1,
              userId: USER_B,
              status: "pending",
              items: [{ questionId: Q1, result: null, gradedAt: null }],
            },
          ],
        },
      });
      const transitions = createTransitions(harness.runtime);

      const res = await transitions.recordAttempt({
        sessionId: SESS_1,
        questionId: Q1,
        result: "G",
      });
      expect(res).toEqual({ ok: false, error: "列印練習或題目不存在" });
      expect(harness.state.attempts).toHaveLength(0);
      expect(harness.pendingAfterCount).toBe(0);
    });
  });

  describe("updateGuidance — Settings, Mastery replay & Exam Goals", () => {
    it("skips Mastery replay and Recommendation Snapshot recompute when only lightsWindow changes", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          settings: {
            [USER_A]: {
              grade: "P4",
              masteryThreshold: 5,
              lightsWindow: 10,
            },
          },
        },
      });
      // Inject fault on replayMasteryForUser to prove it is NOT called when threshold is unchanged
      harness.setFaults({ failOnTxMethod: "replayMasteryForUser" });
      const transitions = createTransitions(harness.runtime);

      const res = await transitions.updateGuidance({
        settings: {
          grade: "P4",
          masteryThreshold: 5,
          lightsWindow: 8,
        },
      });

      expect(res).toEqual({ ok: true, goalId: null });
      expect(harness.state.settings[USER_A]?.lightsWindow).toBe(8);
      expect(harness.revalidatedBatches).toEqual([
        ["/math/settings", "/math/book", "/math/print"],
      ]);
      expect(harness.pendingAfterCount).toBe(0);
    });

    it("replays Mastery inside the same transaction and schedules snapshot recompute when masteryThreshold changes", async () => {
      const t0 = new Date("2026-11-28T08:00:00.000Z");
      const t1 = new Date("2026-11-28T08:01:00.000Z");
      const t2 = new Date("2026-11-28T08:02:00.000Z");
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [seedQuestion(Q1)],
          settings: {
            [USER_A]: {
              grade: "P4",
              masteryThreshold: 5,
              lightsWindow: 10,
            },
          },
          attempts: [
            {
              userId: USER_A,
              questionId: Q1,
              variantId: null,
              result: "G",
              source: "screen",
              createdAt: t0,
            },
            {
              userId: USER_A,
              questionId: Q1,
              variantId: null,
              result: "G",
              source: "screen",
              createdAt: t1,
            },
            {
              userId: USER_A,
              questionId: Q1,
              variantId: null,
              result: "G",
              source: "screen",
              createdAt: t2,
            },
          ],
          mastery: {
            [`${USER_A}:${Q1}`]: {
              streak: 3,
              mastered: false,
              masteredAt: null,
              updatedAt: t2,
            },
          },
        },
      });
      const transitions = createTransitions(harness.runtime);

      const res = await transitions.updateGuidance({
        settings: {
          grade: "P4",
          masteryThreshold: 3,
          lightsWindow: 10,
        },
      });

      expect(res).toEqual({ ok: true, goalId: null });
      expect(harness.state.mastery[`${USER_A}:${Q1}`]?.mastered).toBe(true);
      expect(harness.revalidatedBatches).toEqual([
        ["/math/settings", "/math/book", "/math/print", "/math"],
      ]);

      await harness.flushAfter();
      expect(harness.recomputeCalls).toEqual([USER_A]);
    });

    it("rolls back user_settings when Mastery replay fails mid-transaction (no split-brain state)", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          settings: {
            [USER_A]: {
              grade: "P4",
              masteryThreshold: 5,
              lightsWindow: 10,
            },
          },
        },
      });
      harness.setFaults({ failOnTxMethod: "replayMasteryForUser" });
      const transitions = createTransitions(harness.runtime);

      const res = await transitions.updateGuidance({
        settings: {
          grade: "P5",
          masteryThreshold: 3,
          lightsWindow: 10,
        },
      });

      expect(res).toEqual({ ok: false, error: "儲存失敗，請稍後重試" });
      expect(harness.state.settings[USER_A]).toEqual({
        grade: "P4",
        masteryThreshold: 5,
        lightsWindow: 10,
      });
      expect(harness.revalidatedBatches).toEqual([]);
      expect(harness.pendingAfterCount).toBe(0);
    });

    it("triggers snapshot recompute only when active recent Exam Goal ID or goalTopics change", async () => {
      const harness = createMemoryTransitionHarness({
        now: new Date("2026-11-28T09:00:00.000Z"),
        initial: {
          settings: {
            [USER_A]: {
              grade: "P4",
              masteryThreshold: 5,
              lightsWindow: 10,
            },
          },
        },
      });
      const transitions = createTransitions(harness.runtime);

      // 1) Create first goal → auto-pinned recent → recomputes
      const g1 = await transitions.updateGuidance({
        goal: {
          op: "save",
          name: "期中測驗",
          date: "2026-12-10",
          goalTopics: ["雞兔同籠"],
        },
      });
      expect(g1.ok).toBe(true);
      if (!g1.ok || !g1.goalId) throw new Error("expected g1 id");
      const goal1Id = g1.goalId;
      await harness.flushAfter();
      expect(harness.recomputeCalls).toHaveLength(1);

      // 2) Create second goal → non-recent → does NOT recompute
      const g2 = await transitions.updateGuidance({
        goal: {
          op: "save",
          name: "期末大考",
          date: "2026-12-25",
          goalTopics: ["行程問題"],
        },
      });
      expect(g2.ok).toBe(true);
      if (!g2.ok || !g2.goalId) throw new Error("expected g2 id");
      const goal2Id = g2.goalId;
      await harness.flushAfter();
      expect(harness.recomputeCalls).toHaveLength(1);

      // 3) Rename active recent goal without changing goalTopics → does NOT recompute
      await transitions.updateGuidance({
        goal: {
          op: "save",
          goalId: goal1Id,
          name: "期中正式測驗",
          date: "2026-12-12",
          goalTopics: ["雞兔同籠"],
        },
      });
      await harness.flushAfter();
      expect(harness.recomputeCalls).toHaveLength(1);

      // 4) Re-pinning already-recent goal1 → no-op on fingerprint → does NOT recompute
      await transitions.updateGuidance({
        goal: { op: "pinRecent", goalId: goal1Id },
      });
      await harness.flushAfter();
      expect(harness.recomputeCalls).toHaveLength(1);

      // 5) Pin goal2 as recent → active recent goal & topics change → recomputes!
      await transitions.updateGuidance({
        goal: { op: "pinRecent", goalId: goal2Id },
      });
      await harness.flushAfter();
      expect(harness.recomputeCalls).toHaveLength(2);

      // 6) Delete active recent goal2 → promotes goal1 → recomputes!
      await transitions.updateGuidance({
        goal: { op: "delete", goalId: goal2Id },
      });
      await harness.flushAfter();
      expect(harness.recomputeCalls).toHaveLength(3);
    });

    it("rolls back settings update when combined atomic updateGuidance fails Exam Goal topic whitelist check", async () => {
      const harness = createMemoryTransitionHarness({
        now: new Date("2026-11-28T09:00:00.000Z"),
        initial: {
          settings: {
            [USER_A]: {
              grade: "P3",
              masteryThreshold: 5,
              lightsWindow: 10,
            },
          },
        },
      });
      const transitions = createTransitions(harness.runtime);

      const res = await transitions.updateGuidance({
        settings: {
          grade: "P6",
          masteryThreshold: 5,
          lightsWindow: 10,
        },
        goal: {
          op: "save",
          name: "競賽",
          date: "2026-12-20",
          goalTopics: ["不存在的考點"],
        },
      });

      expect(res).toEqual({
        ok: false,
        error: "未知考點標籤：不存在的考點",
      });
      expect(harness.state.settings[USER_A]?.grade).toBe("P3");
      expect(harness.revalidatedBatches).toEqual([]);
      expect(harness.pendingAfterCount).toBe(0);
    });
  });

  describe("curateStudyBook — add, remove & intake", () => {
    it("adds visible questions, records click telemetry only when fromRecommendation is true and added > 0, and skips duplicate adds", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [
            seedQuestion(Q1),
            seedQuestion(Q2, { visibility: "private", uploaderId: USER_B }),
          ],
          books: [{ id: BOOK_A, userId: USER_A, name: "我的學習本" }],
        },
      });
      const transitions = createTransitions(harness.runtime);

      // Foreign private question Q2 is filtered out; Q1 is inserted
      const first = await transitions.curateStudyBook({
        op: "add",
        questionIds: [Q1, Q2],
        fromRecommendation: true,
      });
      expect(first).toEqual({ ok: true, bookId: BOOK_A, added: 1 });
      expect(harness.revalidatedBatches).toEqual([["/math/book", "/math/bank", "/math"]]);
      await harness.flushAfter();
      expect(harness.clickEvents).toEqual([
        { userId: USER_A, questionIds: [Q1] },
      ]);
      expect(harness.recomputeCalls).toEqual([USER_A]);

      // Duplicate add of Q1 → added === 0 → skips revalidation, click telemetry & recompute
      const dup = await transitions.curateStudyBook({
        op: "add",
        questionIds: [Q1],
        fromRecommendation: true,
      });
      expect(dup).toEqual({ ok: true, bookId: BOOK_A, added: 0 });
      expect(harness.revalidatedBatches).toHaveLength(1);
      expect(harness.pendingAfterCount).toBe(0);
    });

    it("triggers snapshot recompute when removing an existing Study Book item and skips no-op removals", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [seedQuestion(Q1), seedQuestion(Q3)],
          books: [{ id: BOOK_A, userId: USER_A, name: "我的學習本" }],
          bookItems: [{ bookId: BOOK_A, questionId: Q1 }],
        },
      });
      const transitions = createTransitions(harness.runtime);

      const removed = await transitions.curateStudyBook({
        op: "remove",
        bookId: BOOK_A,
        questionId: Q1,
      });
      expect(removed).toEqual({ ok: true, bookId: BOOK_A, removed: true });
      await harness.flushAfter();
      expect(harness.recomputeCalls).toEqual([USER_A]);

      const noop = await transitions.curateStudyBook({
        op: "remove",
        bookId: BOOK_A,
        questionId: Q3,
      });
      expect(noop).toEqual({ ok: true, bookId: BOOK_A, removed: false });
      expect(harness.pendingAfterCount).toBe(0);
    });

    it("distinguishes manual intake (origin=community, no chat log) from Question Extraction intake (origin=ai + R2 key check + atomic chat log)", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          books: [{ id: BOOK_A, userId: USER_A, name: "我的學習本" }],
        },
      });
      const transitions = createTransitions(harness.runtime);

      // 1) Manual intake (private)
      const manual = await transitions.curateStudyBook({
        op: "intake",
        bookId: BOOK_A,
        draft: {
          title: "手動錄入題",
          bodyMd: "1 + 1 = ?",
          answerMd: "2",
          share: "private",
        },
      });
      expect(manual.ok).toBe(true);
      expect(harness.state.questions[0]?.origin).toBe("community");
      expect(harness.state.agentMessages).toHaveLength(0);
      expect(harness.revalidatedBatches[0]).toEqual(["/math/book", "/math"]);

      // 2) Foreign R2 key rejected on Question Extraction intake
      const badKey = await transitions.curateStudyBook({
        op: "intake",
        bookId: BOOK_A,
        draft: {
          title: "越權圖片題",
          bodyMd: "2 + 2 = ?",
          answerMd: "4",
        },
        extractionImageKeys: [`u/${USER_B}/img.png`],
      });
      expect(badKey).toEqual({ ok: false, error: "圖片來源無效" });

      // 3) Valid Question Extraction intake (shared to public bank)
      const extracted = await transitions.curateStudyBook({
        op: "intake",
        bookId: BOOK_A,
        draft: {
          title: "拍照提取題",
          bodyMd: "3 + 5 = ?",
          answerMd: "8",
          share: "public",
        },
        extractionImageKeys: [`u/${USER_A}/photo1.jpg`],
      });
      expect(extracted.ok).toBe(true);
      expect(harness.state.questions[1]?.origin).toBe("ai");
      expect(harness.state.agentMessages).toHaveLength(2);
      expect(harness.revalidatedBatches[1]).toEqual([
        "/math/book",
        "/math",
        "/math/bank",
        "/admin",
      ]);

      // 4) Atomic rollback if chat thread append throws mid-transaction
      harness.setFaults({ failOnTxMethod: "appendExtractionThreadLog" });
      const failedExtract = await transitions.curateStudyBook({
        op: "intake",
        bookId: BOOK_A,
        draft: {
          title: "應回滾的提取題",
          bodyMd: "9 + 9 = ?",
          answerMd: "18",
        },
        extractionImageKeys: [`u/${USER_A}/photo2.jpg`],
      });
      expect(failedExtract).toEqual({
        ok: false,
        error: "確認收錄失敗，請重試",
      });
      // Question count & bookItems count remain at 2 (rolled back!)
      expect(harness.state.questions).toHaveLength(2);
      expect(harness.state.bookItems).toHaveLength(2);
    });
  });

  describe("after() background isolation", () => {
    it("isolates telemetry and snapshot recompute failures in after() without throwing or blocking sibling tasks", async () => {
      const harness = createMemoryTransitionHarness({
        initial: {
          questions: [seedQuestion(Q1)],
          books: [{ id: BOOK_A, userId: USER_A, name: "我的學習本" }],
        },
      });
      harness.setFaults({ failTelemetry: true, failRecompute: true });
      const transitions = createTransitions(harness.runtime);

      const res = await transitions.curateStudyBook({
        op: "add",
        questionIds: [Q1],
        fromRecommendation: true,
      });

      expect(res).toEqual({ ok: true, bookId: BOOK_A, added: 1 });
      await expect(harness.flushAfter()).resolves.toBeUndefined();
      expect(harness.loggedErrors).toHaveLength(2);
      expect(harness.loggedErrors.map((e) => e.message)).toEqual([
        "[transitions] recommendation click telemetry failed:",
        "[transitions] recommendation snapshot recompute failed:",
      ]);
    });
  });
});
