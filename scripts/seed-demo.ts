/**
 * 演示帳號種子腳本（owner 請求 2026-11-23）：
 *   pnpm run seed:demo       # = tsx --env-file=.env.local scripts/seed-demo.ts
 *
 * 前置：.env.local 已配真實 DATABASE_URL，且 `pnpm exec drizzle-kit migrate` 已跑。
 * 冪等：已存在同名演示題即整體跳過（安全重跑）。
 * 內容：demo@mathchampion.app / demo1234（role=admin）+ 標籤 + 4 道公開題
 * + 學習本（3 題）+ 目標 + 作答軌跡（紅綠燈/掌握進度可見）。
 */
import { eq } from "drizzle-orm";

import { db } from "../src/db";
import { user } from "../src/features/auth/schema";
import { bookItems, books } from "../src/features/book/schema";
import { examGoals } from "../src/features/goals/schema";
import { userSettings } from "../src/features/settings/schema";
import { questionTags, questions, tags } from "../src/features/bank/schema";
import {
  attempts,
  questionMastery,
} from "../src/features/practice/schema";
import { computeNextMastery, type MasteryResult } from "../src/features/practice/mastery";
import { auth } from "../src/features/auth";

const DEMO_EMAIL = "demo@mathchampion.app";
const DEMO_PASSWORD = "demo1234";
const DEMO_NAME = "示範家長";
const THRESHOLD = 3;

const GRADES = ["P1", "P2", "P3", "P4", "P5", "P6", "S1", "S2", "S3", "S4", "S5", "S6"];
const TOPICS = [
  "雞兔同籠",
  "行程問題",
  "數論·餘數",
  "幾何計數",
  "邏輯推理",
  "分數應用",
  "抽屜原理",
  "還原問題",
];

type SeedQuestion = {
  title: string;
  body: string;
  answer: string;
  analysis: string;
  grade: string;
  topic: string;
  /** (result, minutesAgo) 舊→新 */
  attempts: Array<[MasteryResult, number]>;
};

const SEED_QUESTIONS: SeedQuestion[] = [
  {
    title: "雞兔同籠：籠中雞兔各幾隻？",
    body: "籠子裡有若干隻雞和兔，從上面數共有 **35 個頭**，從下面數共有 **94 隻腳**。問雞和兔各有多少隻？\n\n設兔有 $x$ 隻，用「假設法」：假設全部都是雞……",
    answer: "兔 **12** 隻，雞 **23** 隻。",
    analysis:
      "假設 35 隻全是雞，應有 35 × 2 = 70 隻腳，比實際少 94 − 70 = 24 隻。每把一隻雞換成兔多 2 隻腳，所以兔 = 24 ÷ 2 = 12，雞 = 35 − 12 = 23。",
    grade: "P4",
    topic: "雞兔同籠",
    attempts: [
      ["R", 5 * 24 * 60],
      ["G", 4 * 24 * 60],
      ["G", 3 * 24 * 60],
      ["R", 2 * 24 * 60],
      ["G", 24 * 60],
      ["G", 120],
    ],
  },
  {
    title: "行程問題：火車過橋要多久？",
    body: "一列火車長 **160 米**，以每秒 **18 米** 的速度駛過一座長 **200 米** 的大橋。火車完全通過大橋需要多少秒？\n\n提示：完全通過 = 車頭上橋到車尾離橋。",
    answer: "**20 秒**。",
    analysis: "完全通過 = 車尾也要離橋，總路程 = 160 + 200 = 360 米，360 ÷ 18 = 20 秒。",
    grade: "P4",
    topic: "行程問題",
    attempts: [["R", 3 * 24 * 60]],
  },
  {
    title: "數論：循環小數的週期",
    body: "小數 $0.384615384615\\cdots$ 是循環小數。它的第 **50 位**小數是什麼？\n\n- 先找循環節：**384615**，週期為 6\n- 再用**餘數**定位：50 ÷ 6 = 8 餘 2",
    answer: "**8**。",
    analysis: "週期 6，50 ÷ 6 = 8 餘 2 → 對應循環節第 2 位，即 **8**。",
    grade: "P5",
    topic: "數論·餘數",
    attempts: [],
  },
  {
    title: "幾何：網格中的長方形計數",
    body: "**2 × 3** 的方格網中，一共可以數出多少個**長方形**？\n\n- 橫向線段選 2 條：$C(4,2)=6$ 種\n- 縱向線段選 2 條：$C(3,2)=3$ 種",
    answer: "**18 個**。",
    analysis: "長方形由兩條橫線與兩條縱線唯一確定：6 × 3 = 18。",
    grade: "P4",
    topic: "幾何計數",
    attempts: [
      ["G", 7 * 24 * 60],
      ["G", 5 * 24 * 60],
      ["G", 2 * 24 * 60],
    ],
  },
];

async function main() {
  // ── 1. 演示帳號（冪等：重跑找到既有用戶）────────────────────────
  let userId: string;
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, DEMO_EMAIL));
  if (existing.length > 0) {
    userId = existing[0].id;
    console.log(`[seed] 演示用戶已存在：${userId}`);
  } else {
    const res = await auth.api.signUpEmail({
      body: { email: DEMO_EMAIL, password: DEMO_PASSWORD, name: DEMO_NAME },
    });
    userId = res.user.id;
    console.log(`[seed] 演示用戶已創建：${userId}`);
  }

  // 管理員（演示帳號可看 /admin）。
  await db.update(user).set({ role: "admin", name: DEMO_NAME }).where(eq(user.id, userId));

  // ── 2. 冪等總閘：演示題已存在 → 內容部分跳過 ───────────────────
  const dup = await db
    .select({ id: questions.id })
    .from(questions)
    .where(eq(questions.title, SEED_QUESTIONS[0].title));
  if (dup.length > 0) {
    console.log("[seed] 演示內容已存在，跳過內容寫入（帳號/角色已確保）。完成。");
    return;
  }

  // ── 3. 標籤 ────────────────────────────────────────────────
  const tagId = new Map<string, string>();
  for (const name of [...GRADES, ...TOPICS]) {
    const kind = (GRADES as readonly string[]).includes(name) ? "grade" : "topic";
    const found = await db
      .select({ id: tags.id })
      .from(tags)
      .where(eq(tags.name, name));
    const id =
      found[0]?.id ??
      (await db.insert(tags).values({ kind, name }).returning({ id: tags.id }))[0].id;
    tagId.set(name, id);
  }
  console.log(`[seed] 標籤就緒（${tagId.size} 個）`);

  // ── 4. 題目（官方 · 公開）+ 題標籤 + 軌跡 + 掌握物化 ────────────
  for (const q of SEED_QUESTIONS) {
    const [row] = await db
      .insert(questions)
      .values({
        title: q.title,
        bodyMd: q.body,
        answerMd: q.answer,
        analysisMd: q.analysis,
        visibility: "public",
        origin: "official",
        uploaderId: userId,
        status: "active",
      })
      .returning({ id: questions.id });

    await db.insert(questionTags).values([
      { questionId: row.id, tagId: tagId.get(q.grade)! },
      { questionId: row.id, tagId: tagId.get(q.topic)! },
    ]);

    // 軌跡（append-only 種子）+ 掌握物化（與 AD-8 同一純函數折疊，保證一致）
    let state: Parameters<typeof computeNextMastery>[0] = null;
    for (const [result, minutesAgo] of q.attempts) {
      const at = new Date(Date.now() - minutesAgo * 60_000);
      await db.insert(attempts).values({
        userId,
        questionId: row.id,
        result,
        source: "screen",
        createdAt: at,
      });
      state = computeNextMastery(state, result, THRESHOLD, at);
    }
    if (state) {
      await db
        .insert(questionMastery)
        .values({ userId, questionId: row.id, ...state })
        .onConflictDoUpdate({
          target: [questionMastery.userId, questionMastery.questionId],
          set: { ...state },
        });
    }
    console.log(`[seed] 題目：${q.title}（attempts ${q.attempts.length}）`);
  }

  // ── 5. 用戶設定 + 考試目標 ─────────────────────────────────
  await db
    .insert(userSettings)
    .values({ userId, grade: "P4", masteryThreshold: THRESHOLD, lightsWindow: 8 })
    .onConflictDoUpdate({
      target: userSettings.userId,
      set: { grade: "P4", masteryThreshold: THRESHOLD, lightsWindow: 8, updatedAt: new Date() },
    });

  const goalDate = new Date(Date.now() + 113 * 864e5).toISOString().slice(0, 10);
  await db.insert(examGoals).values({
    userId,
    name: "香港數學奧林匹克初賽（HKMO 初級組）",
    date: goalDate,
    goalTopics: ["數論·餘數", "邏輯推理", "幾何計數"],
    isRecent: true,
  });
  console.log(`[seed] 設定 + 目標（${goalDate}）`);

  // ── 6. 默認學習本 + 3 題 ──────────────────────────────────
  const [book] = await db
    .insert(books)
    .values({ userId, name: "HKMO 備戰本" })
    .returning({ id: books.id });
  const all = await db
    .select({ id: questions.id, title: questions.title })
    .from(questions);
  const byTitle = new Map(all.map((r) => [r.title, r.id]));
  const inBook = ["雞兔同籠：籠中雞兔各幾隻？", "行程問題：火車過橋要多久？", "幾何：網格中的長方形計數"];
  for (const t of inBook) {
    const qid = byTitle.get(t);
    if (qid) await db.insert(bookItems).values({ bookId: book.id, questionId: qid });
  }
  console.log("[seed] 學習本 HKMO 備戰本（3 題）");

  console.log(
    `\n[seed] ✅ 完成。演示帳號：${DEMO_EMAIL} / ${DEMO_PASSWORD}（管理員）\n` +
      "       打開 http://localhost:3000/login 用它登入即可預覽全部功能。",
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[seed] FAILED:", err);
    process.exit(1);
  });
