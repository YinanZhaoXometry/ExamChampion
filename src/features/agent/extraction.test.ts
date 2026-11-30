import { describe, expect, it } from "vitest";

import type { LanguageModelV4GenerateResult } from "@ai-sdk/provider";
import { generateText, type LanguageModel } from "ai";
import { MockLanguageModelV4 } from "ai/test";

import type { TagRecord } from "@/features/bank";

import {
  buildExtractionPrompt,
  buildExtractionSelfCheckPrompt,
  extractQuestions,
  matchTagByName,
} from "./extraction";

/**
 * 識題提取單測（票 02 / AD-5 / spec B3/B6）：mock provider 驗證
 * ① 提取 schema 解析（AI JSON → 候選字段映射）；② 逐題自檢剔除路徑
 * （失敗題剔除不炸整批、單題調用異常也不炸批）；③ 標籤名映射
 * （精確同名、大小寫兜底、未知置空 + 提示）。真機冒煙等 AI_API_KEY。
 */

const TAGS: TagRecord[] = [
  { id: "tag-grade-3", kind: "grade", name: "三年級", createdAt: new Date() },
  { id: "tag-topic-jit", kind: "topic", name: "雞兔同籠", createdAt: new Date() },
];

type RecordedCall = { system: string; prompt: string; imageCount: number };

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

/**
 * 隊列式 mock：第 1 次調用（批量提取）返回 responses[0]，之後每次（逐題
 * 自檢）依序返回 responses[1..]；記錄每次收到的 system/user 文本與圖片數。
 */
function queuedModel(
  responses: string[],
  calls: RecordedCall[],
): LanguageModel {
  let n = 0;
  return new MockLanguageModelV4({
    doGenerate: async ({ prompt }) => {
      const messages = prompt as Array<{
        role: string;
        content:
          | string
          | Array<{ type: string; text?: string; image?: unknown }>;
      }>;
      const system = String(
        messages.find((m) => m.role === "system")?.content ?? "",
      );
      const userContent =
        messages.find((m) => m.role === "user")?.content ?? [];
      const parts = Array.isArray(userContent) ? userContent : [];
      const userText = parts.map((c) => c.text ?? "").join("");
      // AI SDK 內部會把 ImagePart 規整為 provider 的 file 部件，兩種形態都計。
      const imageCount = parts.filter(
        (c) => c.type === "image" || c.type === "file",
      ).length;
      calls.push({ system, prompt: userText, imageCount });
      const response = responses[Math.min(n, responses.length - 1)]!;
      n += 1;
      return jsonResponse(response);
    },
  });
}

// 測試走 data URL：AI SDK 對遠程 URL 圖片可能觸發下載，mock 路徑必須零網絡。
const PNG_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const IMAGE_URL_OF = () => PNG_DATA_URL;
const LIST_TAGS = async () => TAGS;

const GOOD_Q1 = {
  title: "雞兔同籠",
  body_md: "籠中有 20 頭 56 足，問雞兔各幾何？",
  answer_md: "雞 12、兔 8",
  analysis_md: "設兔 x……",
  grade_tag: "三年級",
  topic_tag: "雞兔同籠",
};

const GOOD_Q2 = {
  title: "火車過橋",
  body_md: "火車長 200 米，過 700 米橋需 30 秒，求車速。",
  answer_md: "30 米/秒",
  analysis_md: "橋長+車長=路程……",
  grade_tag: "五年級",
  topic_tag: "行程問題",
};

describe("prompt 構建（純函數）", () => {
  it("提取 prompt 帶圖片 URL 與輸出格式說明", () => {
    const parts = buildExtractionPrompt(
      ["k1.png", "k2.jpg"],
      (key) => `https://img.test/${key}`,
    );
    expect(parts.system).toContain("識題");
    expect(parts.imageUrls).toEqual([
      "https://img.test/k1.png",
      "https://img.test/k2.jpg",
    ]);
    expect(parts.text).toContain("2 張圖片");
    expect(parts.text).toContain(
      "{questions: [{title, body_md, answer_md, analysis_md, grade_tag, topic_tag}]}",
    );
  });

  it("自檢 prompt 注入草稿全文與復核指令", () => {
    const { system, prompt } = buildExtractionSelfCheckPrompt(GOOD_Q1);
    expect(system).toContain("審校");
    expect(prompt).toContain(GOOD_Q1.body_md);
    expect(prompt).toContain(GOOD_Q1.answer_md);
    expect(prompt).toContain("{ok, reason}");
  });
});

describe("matchTagByName（spec B6 標籤映射）", () => {
  it("精確同名 → 標籤 id", () => {
    expect(matchTagByName("雞兔同籠", TAGS)).toEqual({
      tagId: "tag-topic-jit",
      unknown: false,
    });
  });

  it("空建議 → 非 unknown、無 id（不留空提示）", () => {
    expect(matchTagByName("", TAGS)).toEqual({ tagId: undefined, unknown: false });
  });

  it("未知標籤 → unknown=true（調用方置空 + 卡上提示）", () => {
    expect(matchTagByName("數論奇幻", TAGS).unknown).toBe(true);
  });
});

describe("extractQuestions（mock provider）", () => {
  it("schema 解析：批量 JSON → 候選字段映射 + 標籤 id 映射；首調用帶圖片", async () => {
    const calls: RecordedCall[] = [];
    const model = queuedModel(
      [
        JSON.stringify({ questions: [GOOD_Q1, GOOD_Q2] }),
        JSON.stringify({ ok: true, reason: "有解且數值一致" }),
        JSON.stringify({ ok: true, reason: "通過" }),
      ],
      calls,
    );

    const result = await extractQuestions("user-1", ["k1.png", "k2.png"], {
      model,
      modelName: "mock-vision-model",
      imageUrlOf: IMAGE_URL_OF,
      listAllTags: LIST_TAGS,
    });

    expect(result.candidates).toHaveLength(2);
    expect(result.dropped).toHaveLength(0);

    const [c1, c2] = result.candidates;
    expect(c1?.title).toBe(GOOD_Q1.title);
    expect(c1?.bodyMd).toBe(GOOD_Q1.body_md);
    expect(c1?.answerMd).toBe(GOOD_Q1.answer_md);
    expect(c1?.analysisMd).toBe(GOOD_Q1.analysis_md);
    // 建議標籤名映射為既有標籤 id（spec B6）。
    expect(c1?.gradeTagId).toBe("tag-grade-3");
    expect(c1?.topicTagId).toBe("tag-topic-jit");
    expect(c1?.tagNote).toBeUndefined();
    // 未知標籤：置空 + 提示（五年級/行程問題不在標籤庫）。
    expect(c2?.gradeTagId).toBeUndefined();
    expect(c2?.topicTagId).toBeUndefined();
    expect(c2?.tagNote).toContain("五年級");
    expect(c2?.tagNote).toContain("行程問題");

    // 首次調用攜帶全部圖片（vision），之後每題一次自檢調用。
    expect(calls).toHaveLength(3);
    expect(calls[0]?.imageCount).toBe(2);
    expect(calls[1]!.prompt).toContain(GOOD_Q1.body_md);
    expect(calls[2]!.prompt).toContain(GOOD_Q2.body_md);
  });

  it("自檢剔除：不通過的題被剔除且原因可見，其餘題存活（不炸整批）", async () => {
    const calls: RecordedCall[] = [];
    const model = queuedModel(
      [
        JSON.stringify({ questions: [GOOD_Q1, GOOD_Q2] }),
        JSON.stringify({ ok: false, reason: "答案 8 與題幹條件對不上" }),
        JSON.stringify({ ok: true, reason: "通過" }),
      ],
      calls,
    );

    const result = await extractQuestions("user-1", ["k1.png"], {
      model,
      imageUrlOf: IMAGE_URL_OF,
      modelName: "mock-vision-model",
      listAllTags: LIST_TAGS,
    });

    expect(result.candidates).toHaveLength(1);
    expect(result.candidates[0]?.title).toBe(GOOD_Q2.title);
    expect(result.dropped).toEqual([
      { title: GOOD_Q1.title, reason: "答案 8 與題幹條件對不上" },
    ]);
    expect(calls).toHaveLength(3);
  });

  it("單題自檢調用異常 → 只剔除該題（不炸整批），原因對用戶可見", async () => {
    let n = 0;
    const model = new MockLanguageModelV4({
      doGenerate: async ({ prompt }) => {
        n += 1;
        const messages = prompt as Array<{
          role: string;
          content:
            | string
            | Array<{ type: string; text?: string; image?: unknown }>;
        }>;
        const userContent = messages.find((m) => m.role === "user")?.content ?? [];
        const userText = Array.isArray(userContent)
          ? userContent.map((c) => c.text ?? "").join("")
          : String(userContent);
        if (n === 1) {
          return jsonResponse(
            JSON.stringify({ questions: [GOOD_Q1, GOOD_Q2] }),
          );
        }
        // 第一題的自檢直接拋錯（模擬供應商故障），第二題正常通過。
        if (userText.includes(GOOD_Q1.body_md)) {
          throw new Error("provider exploded");
        }
        return jsonResponse(JSON.stringify({ ok: true, reason: "通過" }));
      },
    });

    const result = await extractQuestions("user-1", ["k1.png"], {
      model,
      imageUrlOf: IMAGE_URL_OF,
      modelName: "mock-vision-model",
      listAllTags: LIST_TAGS,
    });

    expect(result.candidates.map((c) => c.title)).toEqual([GOOD_Q2.title]);
    expect(result.dropped).toEqual([
      { title: GOOD_Q1.title, reason: "自檢調用失敗，已剔除" },
    ]);
  });

  it("批量輸出非 JSON / 缺字段 → throw `[ai]` 前綴錯誤（整批失敗顯式報錯）", async () => {
    const calls: RecordedCall[] = [];
    const badModel = queuedModel(["這不是 JSON"], calls);
    await expect(
      extractQuestions("user-1", ["k1.png"], {
        model: badModel,
        imageUrlOf: IMAGE_URL_OF,
        modelName: "mock-vision-model",
        listAllTags: LIST_TAGS,
      }),
    ).rejects.toThrow(/^\[ai\]/);

    const incompleteModel = queuedModel(
      [JSON.stringify({ questions: [{ title: "缺題幹" }] })],
      calls,
    );
    await expect(
      extractQuestions("user-1", ["k1.png"], {
        model: incompleteModel,
        imageUrlOf: IMAGE_URL_OF,
        modelName: "mock-vision-model",
        listAllTags: LIST_TAGS,
      }),
    ).rejects.toThrow(/^\[ai\]/);
  });

  it("無圖片 → 顯式報錯，不觸達模型", async () => {
    const calls: RecordedCall[] = [];
    const model = queuedModel(["{}"], calls);
    await expect(
      extractQuestions("user-1", [], {
        model,
        imageUrlOf: IMAGE_URL_OF,
        modelName: "mock-vision-model",
        listAllTags: LIST_TAGS,
      }),
    ).rejects.toThrow(/^\[ai\]/);
    expect(calls).toHaveLength(0);
  });
});

// 防禦性引用：保證 generateText 與本測試同一 SDK 實例（版本漂移時顯式可見）。
void generateText;
