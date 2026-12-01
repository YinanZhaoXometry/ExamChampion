import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { getQuestionForUser } from "@/features/bank";
import { getMastery, getRecentLights } from "@/features/practice";
import { PracticeClient } from "@/features/practice/components";
import { getLightsWindow, getMasteryThreshold } from "@/features/settings";
import { recordAttempt } from "@/features/transitions";

import { AppHeader } from "@/app/_components/app-header";
import { auth } from "@/features/auth";
import { signedInUserOf } from "@/features/auth/session";

export const instant = false;

// 分頁標題：本頁的名字套上根佈局的模板（phase 7 issue 04）。
export const metadata: Metadata = { title: "練習" };

/**
 * 練習頁（票 04 / FR-21 單題死磕 / spec B9；票 05 B2 ① 接線）：路由殼只做
 * 組裝——session → 母題（bank.getQuestionForUser：公開或本人）→ 掌握狀態與
 * 紅綠燈（practice 唯一推導出口 getRecentLights，窗口/閾值來自 settings）
 * → 交給 feature 客戶端組件（AD-11：跨 feature 數據與「判分＋推薦重算」
 * 組合動作由路由層注入，practice 不反向 import goals）。
 */
export default async function PracticePage({
  params,
}: {
  params: Promise<{ questionId: string }>;
}) {
  const { questionId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;

  const question = await getQuestionForUser(userId, questionId);
  if (!question) notFound();

  const threshold = await getMasteryThreshold(userId);
  const window = await getLightsWindow(userId);
  const [masteryRows, lightsByQuestion] = await Promise.all([
    getMastery(userId, [questionId]),
    getRecentLights(userId, [questionId], window),
  ]);
  const mastery = masteryRows.find((m) => m.questionId === questionId) ?? null;

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      <AppHeader title="練習" user={signedInUserOf(session.user)} />
      <PracticeClient
        question={{
          id: question.id,
          title: question.title,
          bodyMd: question.bodyMd,
          answerMd: question.answerMd,
          analysisMd: question.analysisMd,
        }}
        streak={mastery?.streak ?? 0}
        mastered={mastery?.mastered ?? false}
        lights={lightsByQuestion[questionId] ?? []}
        threshold={threshold}
        lightsWindow={window}
        onAttempt={recordAttempt}
      />
    </div>
  );
}
