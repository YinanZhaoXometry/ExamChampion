import { describe, expect, it } from "vitest";

import type { LanguageModelV4GenerateResult } from "@ai-sdk/provider";
import { generateText, type LanguageModel } from "ai";
import { MockLanguageModelV4 } from "ai/test";

import {
  buildGenerationPrompt,
  buildSelfCheckPrompt,
  generateVariant,
  type GeneratedVariant,
  type GenerationQuestion,
} from "./generation";

/**
 * AI 變式生成單測（spec B8）：mock provider 驗證 schema 解析、提示構建與
 * 自檢失敗路徑（`[ai]` 前綴 + 不落庫）。真機冒煙等 AI_API_KEY（見票 03）。
 */

const QUESTION: GenerationQuestion = {
  id: "q-1",
  title: "雞兔同籠",
  bodyMd: "今有雉兔同籠，上有 35 頭，下有 94 足，問雉兔各幾何？",
  answerMd: "雉 23、兔 12",
  analysisMd: "假設全是雞……",
};

const GOOD_VARIANT = {
  body_md: "雞兔同籠，上有 20 頭，下有 56 足，問雉兔各幾何？",
  answer_md: "雉 12、兔 8",
  analysis_md: "設兔 x……",
};

type RecordedCall = { system: string; prompt: string };

function jsonResponse(text: string): LanguageModelV4GenerateResult {
  return {
    content: [{ type: "text", text }],
    finishReason: { unified: "stop", raw: "stop" },
    usage: {
      inputTokens: {
        total: 10,
        noCache: 10,
        cacheRead: undefined,
        cacheWrite: undefined,
      },
      outputTokens: {
        total: 20,
        text: 20,
        reasoning: undefined,
      },
    },
    warnings: [],
  };
}

/** 兩步 mock：第 1 次調用返回生成文本，第 2 次返回自檢文本；記錄每次收到的 prompt。 */
function twoStepModel(
  firstText: string,
  secondText: string,
  calls: RecordedCall[],
): LanguageModel {
  let n = 0;
  return new MockLanguageModelV4({
    doGenerate: async ({ prompt }) => {
      const messages = prompt as Array<{
        role: string;
        content: string | Array<{ type: string; text?: string }>;
      }>;
      const system =
        messages.find((m) => m.role === "system")?.content ?? "";
      const userContent = messages.find((m) => m.role === "user")?.content ?? [];
      const userText = Array.isArray(userContent)
        ? userContent.map((c) => c.text ?? "").join("")
        : String(userContent);
      calls.push({ system: String(system), prompt: userText });
      n += 1;
      return jsonResponse(n === 1 ? firstText : secondText);
    },
  });
}

describe("prompt 構建（純函數）", () => {
  it("生成 prompt 注入母題全文與策略定義", () => {
    const { system, prompt } = buildGenerationPrompt(QUESTION, "samer");
    expect(system).toContain("出題教練");
    expect(prompt).toContain("雞兔同籠");
    expect(prompt).toContain(QUESTION.bodyMd);
    expect(prompt).toContain(QUESTION.answerMd);
    expect(prompt).toContain("同類變式");
    expect(prompt).toContain("舉一反三");
    expect(prompt).toContain("{body_md, answer_md, analysis_md}");
  });

  it("自檢 prompt 注入待審變式全文與復核指令", () => {
    const { system, prompt } = buildSelfCheckPrompt(
      QUESTION,
      "numeric",
      GOOD_VARIANT,
    );
    expect(system).toContain("審校");
    expect(prompt).toContain(GOOD_VARIANT.body_md);
    expect(prompt).toContain(GOOD_VARIANT.answer_md);
    expect(prompt).toContain("數值替換");
    expect(prompt).toContain("{ok, reason}");
  });
});

describe("generateVariant（mock provider）", () => {
  it("schema 解析：合法 JSON → 字段映射 + createdByModel 透傳；第二步自檢輸入含草稿", async () => {
    const calls: RecordedCall[] = [];
    const model = twoStepModel(
      JSON.stringify(GOOD_VARIANT),
      JSON.stringify({ ok: true, reason: "有解且數值一致" }),
      calls,
    );

    const v: GeneratedVariant = await generateVariant(QUESTION, "samer", {
      model,
      modelName: "mock-text-model",
    });

    expect(v.bodyMd).toBe(GOOD_VARIANT.body_md);
    expect(v.answerMd).toBe(GOOD_VARIANT.answer_md);
    expect(v.analysisMd).toBe(GOOD_VARIANT.analysis_md);
    expect(v.createdByModel).toBe("mock-text-model");
    // 兩次模型調用：生成 + 自檢；自檢輸入含生成草稿。
    expect(calls.length).toBe(2);
    expect(calls[1]!.prompt).toContain(GOOD_VARIANT.body_md);
  });

  it("自檢未通過 → throw `[ai] 變式自檢未通過` 且攜帶理由（後續寫庫路徑不可達）", async () => {
    const calls: RecordedCall[] = [];
    const model = twoStepModel(
      JSON.stringify(GOOD_VARIANT),
      JSON.stringify({ ok: false, reason: "答案 8 與題幹條件對不上" }),
      calls,
    );

    await expect(
      generateVariant(QUESTION, "numeric", { model, modelName: "mock" }),
    ).rejects.toThrow("[ai] 變式自檢未通過：答案 8 與題幹條件對不上");
    // 自檢失敗即中止：只發生兩次模型調用；入庫只發生在 action 層且在成功之後。
    expect(calls.length).toBe(2);
  });

  it("生成結果缺字段（zod 不過）→ throw `[ai]` 前綴錯誤，不進入自檢", async () => {
    const calls: RecordedCall[] = [];
    const model = twoStepModel(JSON.stringify({ body_md: "只有題幹" }), "", calls);

    await expect(
      generateVariant(QUESTION, "numeric", { model, modelName: "mock" }),
    ).rejects.toThrow(/^\[ai\]/);
    expect(calls.length).toBe(1);
  });

  it("模型輸出非 JSON → throw `[ai]` 前綴錯誤", async () => {
    const calls: RecordedCall[] = [];
    const model = twoStepModel("這不是 JSON", "", calls);

    await expect(
      generateVariant(QUESTION, "advanced", { model, modelName: "mock" }),
    ).rejects.toThrow(/^\[ai\]/);
    expect(calls.length).toBe(1);
  });
});

// 防禦性引用：保證 generateText 與本測試同一 SDK 實例（版本漂移時顯式可見）。
void generateText;
