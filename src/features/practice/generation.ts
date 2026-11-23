import { Output, generateText, type LanguageModel } from "ai";
import { z } from "zod";

import { env } from "@/env";
import { textModel } from "@/lib/ai";

/**
 * AI 變式生成核（AD-5 / spec B8 / FR-21..24）：兩步走——
 * ① structured output 生成（zod schema：body_md/answer_md/analysis_md，
 *   prompt 注入母題全文 + 策略定義 PRD FR-22）；
 * ② 自檢調用（模型復核有解性與數值一致性，輸出 {ok, reason}）。
 * 任一步失敗 → throw `[ai] …` 前綴錯誤，**不寫任何庫**（入庫只發生在
 * actions/create-variant.ts，且僅在 generateVariant 成功返回之後）。
 * 真機冒煙依賴 AI_API_KEY（本模塊單測全部走注入的 mock model）。
 */

export type VariantStrategy = "numeric" | "samer" | "advanced";

/** 生成所需的母題最小投影（BankQuestionDetail 的子集）。 */
export type GenerationQuestion = {
  id: string;
  title: string;
  bodyMd: string;
  answerMd: string;
  analysisMd: string | null;
};

export type GeneratedVariant = {
  bodyMd: string;
  answerMd: string;
  analysisMd: string;
  /** 實際使用的模型名（env 注入或測試注入），落 question_variants.created_by_model。 */
  createdByModel: string;
};

/** 生成結果 schema（AD-5：AI 結構化輸出 schema 與 DB 寫入 DTO 分離，字段對應 body_md 等）。 */
export const variantSchema = z.object({
  body_md: z.string().min(1, "題幹不可為空"),
  answer_md: z.string().min(1, "答案不可為空"),
  analysis_md: z.string().min(1, "解析不可為空"),
});

/** 自檢結果 schema（AD-5 第二步）。 */
export const selfCheckSchema = z.object({
  ok: z.boolean(),
  reason: z.string(),
});

/** 生成類 Action 的入參 schema（"use server" 模塊只能導出異步函數，schema 放本模塊）。 */
export const variantRequestSchema = z.object({
  questionId: z.uuid("questionId 須為 UUID"),
  strategy: z.enum(["numeric", "samer", "advanced"]),
});

/** 策略定義（PRD FR-22 原文語義，繁體）。 */
const STRATEGY_RULES: Record<VariantStrategy, string> = {
  numeric: "數值替換：保持題幹邏輯與場景，僅替換核心數值，驗證計算與套用。",
  samer: "同類變式：同知識點、同解題思路，更換場景與表述，驗證舉一反三。",
  advanced:
    "進階拔高：原知識點基礎上隱蔽已知條件或嵌套額外考點，難度略升，驗證深度拓展。",
};

const GENERATOR_SYSTEM =
  "你是小學奧數出題教練。根據母題與指定策略出一道變式題，必須附完整答案與逐步解析。" +
  "題幹/答案/解析用繁體中文 Markdown（可用 $…$ / $$…$$ 數學式與 mermaid 代碼塊），" +
  "數值必須自洽、題目必須有唯一確定解。只輸出 JSON，不做任何額外說明。";

const CHECKER_SYSTEM =
  "你是數學題審校員。給你母題、生成策略與一道 AI 變式題，請復核：" +
  "① 題目有解且解唯一；② 題幹條件與答案數值完全一致（自己動筆驗算）。" +
  "任何一項不成立就 ok=false 並給出簡短理由。只輸出 JSON。";

/** 純函數：構建生成調用的 system + user prompt（單測鎖提示結構）。 */
export function buildGenerationPrompt(
  question: GenerationQuestion,
  strategy: VariantStrategy,
): { system: string; prompt: string } {
  const prompt = [
    `【母題】${question.title}`,
    `題幹：\n${question.bodyMd}`,
    `答案：\n${question.answerMd}`,
    question.analysisMd ? `解析：\n${question.analysisMd}` : "解析：（母題無解析）",
    `【出題策略】${STRATEGY_RULES[strategy]}`,
    "請按上述策略生成一道新變式題，輸出 JSON：{body_md, answer_md, analysis_md}。",
  ].join("\n\n");
  return { system: GENERATOR_SYSTEM, prompt };
}

/** 純函數：構建自檢調用的 system + user prompt（單測鎖提示結構）。 */
export function buildSelfCheckPrompt(
  question: GenerationQuestion,
  strategy: VariantStrategy,
  draft: { body_md: string; answer_md: string; analysis_md: string },
): { system: string; prompt: string } {
  const prompt = [
    `【母題】${question.title}`,
    `題幹：\n${question.bodyMd}`,
    `答案：\n${question.answerMd}`,
    `【生成策略】${STRATEGY_RULES[strategy]}`,
    `【待審變式】`,
    `題幹：\n${draft.body_md}`,
    `答案：\n${draft.answer_md}`,
    `解析：\n${draft.analysis_md}`,
    "請復核並輸出 JSON：{ok, reason}（ok=true 時 reason 給一句通過結論）。",
  ].join("\n\n");
  return { system: CHECKER_SYSTEM, prompt };
}

export type GenerateVariantOptions = {
  /** 測試注入 mock model；缺省用 env 的 AI_TEXT_MODEL（僅服務端）。 */
  model?: LanguageModel;
  /** 與 model 配套的模型名（落 createdByModel）；缺省讀 env。 */
  modelName?: string;
};

export async function generateVariant(
  question: GenerationQuestion,
  strategy: VariantStrategy,
  options: GenerateVariantOptions = {},
): Promise<GeneratedVariant> {
  // model/modelName 均可注入：單測傳 mock 時零 env 依賴（env() 只在真機路徑求值）。
  const model = options.model ?? textModel();
  const modelName = options.modelName ?? env().AI_TEXT_MODEL;

  // 第一步：structured output 生成（zod 校驗，AI SDK 解析失敗會 throw）。
  let draft: z.infer<typeof variantSchema>;
  try {
    const gen = buildGenerationPrompt(question, strategy);
    const result = await generateText({
      model,
      system: gen.system,
      prompt: gen.prompt,
      output: Output.object({ schema: variantSchema }),
    });
    draft = result.output;
  } catch (e) {
    throw new Error(
      `[ai] 變式生成失敗：${e instanceof Error ? e.message : String(e)}`,
    );
  }

  // 第二步：自檢（有解性 + 數值一致性）。ok=false → 顯式報錯，不入庫（AD-5）。
  try {
    const chk = buildSelfCheckPrompt(question, strategy, draft);
    const result = await generateText({
      model,
      system: chk.system,
      prompt: chk.prompt,
      output: Output.object({ schema: selfCheckSchema }),
    });
    const verdict = result.output;
    if (!verdict.ok) {
      throw new Error(`[ai] 變式自檢未通過：${verdict.reason || "未給出理由"}`);
    }
  } catch (e) {
    if (e instanceof Error && e.message.startsWith("[ai]")) throw e;
    throw new Error(
      `[ai] 變式自檢調用失敗：${e instanceof Error ? e.message : String(e)}`,
    );
  }

  return {
    bodyMd: draft.body_md,
    answerMd: draft.answer_md,
    analysisMd: draft.analysis_md,
    createdByModel: modelName,
  };
}
