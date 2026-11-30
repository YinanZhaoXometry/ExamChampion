import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  listAdminQuestions,
  listTags,
} from "@/features/bank";
import { AdminQuestionTable } from "@/features/bank/components/admin/question-table";
import { CreateQuestionDialog } from "@/features/bank/components/admin/create-question-dialog";
import { TagManager } from "@/features/bank/components/admin/tag-manager";
import { auth } from "@/features/auth";

// 讀會話與數據的頁面宣告為可阻塞（同 layout 的 instant 約定）。
export const instant = false;

/**
 * /admin 頁（FR-3/4/37）：題目表格＋新增題目彈窗＋標籤管理。
 * 頁面只組裝 feature 組件與取數（app 不放業務邏輯）；layout 已複查 role。
 */
export default async function AdminBankPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/login");
  if (session.user.role !== "admin") return null; // layout 已攔；防禦性返回

  const [questions, allTags] = await Promise.all([
    listAdminQuestions(session.user.id),
    listTags(session.user.id),
  ]);

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1e293b]">標籤管理</h2>
        </div>
        <TagManager tags={allTags} />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1e293b]">題目列表</h2>
          <CreateQuestionDialog
            gradeTags={allTags.filter((t) => t.kind === "grade")}
            topicTags={allTags.filter((t) => t.kind === "topic")}
          />
        </div>
        <AdminQuestionTable questions={questions} />
      </section>
    </div>
  );
}
