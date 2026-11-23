import { Output, generateText, type LanguageModel } from "ai";
import { z } from "zod";

import { env } from "@/env";
import { visionModel } from "@/lib/ai";

import type { TagRecord } from "@/features/bank";

/**
 * 識題提取管線（epic-06 spec B3/B6 / AD-5 / FR-18/19）：三步走——
 * ① vision model structured output 批量提取（題目陣列 title/body_md/
 *   answer_md/analysis_md + 建議 grade/topic 標籤**名字**）；
 * ② 逐題自檢（模型復核有解性；失敗題剔除並記錄原因，**不炸整批**——
 *   與 practice 變式生成的整批失敗語義不同，FR-19 允許部分成功）；
 * ③ 標籤名映射（spec B6：只對照 bank.listTags 既有標籤，無匹配置空並
 *   提示可手選——**不靜默造新標籤**，標籤管理歸 admin FR-4）。
 * 載荷**瞬態**：本模塊不觸達任何寫路徑；候選只返回給前端暫存，唯一入庫
 * 路徑是確認 Action 經 book.importManual（AD-5 / AD-9 / spec B3）。
 * 真機調用依賴 AI_API_KEY（env）；單測走注入的 mock model（零 env 依賴）。
 */

/** 單題提取 schema（AD-5：AI 結構化輸出 schema 與 DB 寫入 DTO 分離）。 */
export const extractedQuestionSchema = z.object({
  title: z.string().trim().min(1),
  body_md: z.string().trim().min(1),
  answer_md: z.string().trim().min(1),
  analysis_md: z.string().trim().default(""),
  /** 建議標籤是**名字字符串**（spec B6），由服務端映射為既有標籤 id。 */
  grade_tag: z.string().trim().default(""),
  topic_tag: z.string().trim().default(""),
});

/** 批量提取 schema（FR-18：單次可提取一至多道；上限 20 防灌爆）。 */
export const extractionBatchSchema = z.object({
  questions: z.array(extractedQuestionSchema).min(1).max(20),
});

/** 逐題自檢 schema（AD-5 第二步；字段口徑同 practice.selfCheckSchema）。 */
export const extractionSelfCheckSchema = z.object({
  ok: z.boolean(),
  reason: z.string(),
});

/** 映射後的候選題（瞬態；未確認不落庫）。tagNote 為未知標籤置空提示。 */
export type ExtractionCandidate = {
  title: string;
  bodyMd: string;
  answerMd: string;
  analysisMd: string;
  gradeTagId?: string;
  topicTagId?: string;
  tagNote?: string;
};

/** 自檢剔除記錄（用戶可見原因；不炸整批的憑證）。 */
export type ExtractionDrop = { title: string; reason: string };

export type ExtractionResult = {
  candidates: ExtractionCandidate[];
  dropped: ExtractionDrop[];
};

const EXTRACTOR_SYSTEM =
  "你是小學奧數識題助手。給你一或多張題目圖片，請把圖中的數學題逐道完整提取：" +
  "每題輸出 title（簡短標題）、body_md（題幹）、answer_md（答案）、" +
  "analysis_md（解析，圖中沒有就給出你的解法）、grade_tag 與 topic_tag" +
  "（建議的年級與知識點標籤名；標籤庫之外的名稱也可以建議，由系統比對）。" +
  "題幹/答案/解析用繁體中文 Markdown（可用 $…$ / $$…$$ 數學式）。只輸出 JSON。";

const CHECKER_SYSTEM =
  "你是數學題審校員。給你一張從圖片提取的題目草稿，請復核：" +
  "① 題目有解且解唯一；② 題幹條件與答案數值完全一致（自己動筆驗算）。" +
  "任何一項不成立就 ok=false 並給出簡短理由。只輸出 JSON。";

/** 對象鍵擴展名 → image mediaType（file 部件需要；白名單同 storage/presign）。 */
export function mediaTypeOfKey(key: string): string {
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  if (ext === "svg") return "image/svg+xml";
  return "image/png";
}

export type ExtractionPromptParts = {
  system: string;
  text: string;
  /** 附件圖片的公開讀 URL（AD-6 桶自定義域名；vision 走 URL 引用）。 */
  imageUrls: string[];
};

/** 純函數：構建提取調用的 system + 用戶消息部件（單測鎖提示結構）。 */
export function buildExtractionPrompt(
  imageKeys: string[],
  imageUrlOf: (key: string) => string,
): ExtractionPromptParts {
  const text = [
    `請從以下 ${imageKeys.length} 張圖片中提取全部數學題。`,
    "輸出 JSON：{questions: [{title, body_md, answer_md, analysis_md, grade_tag, topic_tag}]}。",
  ].join("\n");
  return {
    system: EXTRACTOR_SYSTEM,
    text,
    imageUrls: imageKeys.map(imageUrlOf),
  };
}

/** 純函數：構建單題自檢調用的 system + prompt（單測鎖提示結構）。 */
export function buildExtractionSelfCheckPrompt(draft: {
  title: string;
  body_md: string;
  answer_md: string;
  analysis_md: string;
}): { system: string; prompt: string } {
  const prompt = [
    `【題目草稿】${draft.title}`,
    `題幹：\n${draft.body_md}`,
    `答案：\n${draft.answer_md}`,
    `解析：\n${draft.analysis_md}`,
    "請復核並輸出 JSON：{ok, reason}（ok=true 時 reason 給一句通過結論）。",
  ].join("\n\n");
  return { system: CHECKER_SYSTEM, prompt };
}

/**
 * 標籤名映射（spec B6 純函數核）：建議名 trim 後與既有標籤**精確同名**
 * 匹配（再退一道大小寫不敏感，照顧拉丁標籤名）；無匹配返回 unknown，
 * 由調用方置空並在卡上提示可手選——不靜默造新標籤。
 */
export function matchTagByName(
  suggested: string,
  tags: TagRecord[],
): { tagId?: string; unknown: boolean } {
  const name = suggested.trim();
  if (name === "") return { unknown: false };
  const exact = tags.find((t) => t.name === name);
  if (exact) return { tagId: exact.id, unknown: false };
  const loose = tags.find(
    (t) => t.name.toLowerCase() === name.toLowerCase(),
  );
  if (loose) return { tagId: loose.id, unknown: false };
  return { unknown: true };
}

export type ExtractQuestionsOptions = {
  /** 測試注入 mock model；缺省用 env 的 AI_VISION_MODEL（僅服務端）。 */
  model?: LanguageModel;
  /** 與 model 配套的模型名（僅用於日誌）；缺省讀 env。 */
  modelName?: string;
  /** 對象鍵 → 公開讀 URL（測試注入；缺省走 storage.publicUrl）。 */
  imageUrlOf?: (key: string) => string;
  /** 標籤清單來源（測試注入；缺省走 bank.listTags）。 */
  listAllTags?: (userId: string) => Promise<TagRecord[]>;
};

export async function extractQuestions(
  userId: string,
  imageKeys: string[],
  options: ExtractQuestionsOptions = {},
): Promise<ExtractionResult> {
  if (imageKeys.length === 0) {
    throw new Error("[ai] 提取需要至少一張圖片");
  }
  const model = options.model ?? visionModel();
  // model/modelName 均可注入：單測傳 mock 時零 env 依賴（env() 只在真機
  // 路徑求值；同 practice.generation 的取捨，測試一律顯式傳 modelName）。
  const modelName = options.modelName ?? env().AI_VISION_MODEL;
  // 缺省依賴惰性解析：mock 注入路徑零 env/db 依賴（同 practice.generation
  // 的取捨——bank barrel 會連帶載入 db client，import 期即調 env()）。
  const imageUrlOf =
    options.imageUrlOf ?? (await import("@/lib/storage")).publicUrl;
  const listAllTags =
    options.listAllTags ?? (await import("@/features/bank")).listTags;

  // 第一步：vision structured output 批量提取（zod 校驗，解析失敗整批報錯）。
  let batch: z.infer<typeof extractionBatchSchema>;
  try {
    const parts = buildExtractionPrompt(imageKeys, imageUrlOf);
    const result = await generateText({
      model,
      system: parts.system,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: parts.text },
            // AI SDK 7：圖片附件用 file 部件（"image" 部件已棄用，見 SDK
            // DeprecationWarning）；URL 引用讀走桶自定義域名（AD-6）。
            ...parts.imageUrls.map((url, i) => ({
              type: "file" as const,
              data: new URL(url),
              mediaType: mediaTypeOfKey(imageKeys[i] ?? ""),
            })),
          ],
        },
      ],
      output: Output.object({ schema: extractionBatchSchema }),
    });
    batch = result.output;
  } catch (e) {
    throw new Error(
      `[ai] 題目提取失敗：${e instanceof Error ? e.message : String(e)}`,
    );
  }
  console.log(
    `[ai] 提取(${modelName}) ${imageKeys.length} 圖 → ${batch.questions.length} 題草稿`,
  );

  // 第二步：逐題自檢——失敗剔除並記錄原因，不炸整批（spec B3 / FR-19）。
  const kept: z.infer<typeof extractedQuestionSchema>[] = [];
  const dropped: ExtractionDrop[] = [];
  for (const draft of batch.questions) {
    try {
      const chk = buildExtractionSelfCheckPrompt(draft);
      const res = await generateText({
        model,
        system: chk.system,
        prompt: chk.prompt,
        output: Output.object({ schema: extractionSelfCheckSchema }),
      });
      if (res.output.ok) {
        kept.push(draft);
      } else {
        const reason = res.output.reason || "自檢未通過";
        dropped.push({ title: draft.title, reason });
        console.log(`[ai] 提取自檢剔除《${draft.title}》：${reason}`);
      }
    } catch (e) {
      // 單題自檢調用失敗只剔除該題（不炸整批），原因對用戶可見。
      dropped.push({ title: draft.title, reason: "自檢調用失敗，已剔除" });
      console.error(`[ai] 提取自檢調用失敗《${draft.title}》：`, e);
    }
  }

  // 第三步：建議標籤名 → 既有標籤 id 映射（spec B6；無匹配置空 + 提示）。
  const allTags = await listAllTags(userId);
  const candidates: ExtractionCandidate[] = kept.map((draft) => {
    const grade = matchTagByName(draft.grade_tag, allTags);
    const topic = matchTagByName(draft.topic_tag, allTags);
    const notes: string[] = [];
    if (grade.unknown) {
      notes.push(`建議年級「${draft.grade_tag}」不在標籤庫，已留空可手選`);
    }
    if (topic.unknown) {
      notes.push(`建議知識點「${draft.topic_tag}」不在標籤庫，已留空可手選`);
    }
    return {
      title: draft.title,
      bodyMd: draft.body_md,
      answerMd: draft.answer_md,
      analysisMd: draft.analysis_md,
      gradeTagId: grade.tagId,
      topicTagId: topic.tagId,
      tagNote: notes.length > 0 ? notes.join("；") : undefined,
    };
  });

  return { candidates, dropped };
}
