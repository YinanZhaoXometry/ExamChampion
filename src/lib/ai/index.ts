import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

import { env } from "@/env";

/**
 * 唯一 AI 接缝（AD-5）：AI SDK 7 OpenAI-compatible provider → BigModel GLM。
 * 模型名只经 env 注入（换模型 = 改环境变量）；调用方只用本文件导出的模型对象。
 * 提取/出题必须走 structured output + 自检两步（见 AD-5 Rule），失败显式报错不入库。
 * 仅服务端使用 —— 客户端组件不得 import 本文件。
 * AI_API_KEY is optional in this app (phase 6): it boots without it, so the
 * seam refuses here, where the key is first needed.
 */
export function aiProvider() {
  const e = env();
  if (!e.AI_API_KEY) {
    throw new Error("[ai] AI_API_KEY is not configured");
  }
  return createOpenAICompatible({
    name: "bigmodel",
    baseURL: e.AI_BASE_URL,
    apiKey: e.AI_API_KEY,
  });
}

export function visionModel() {
  return aiProvider()(env().AI_VISION_MODEL);
}

export function textModel() {
  return aiProvider()(env().AI_TEXT_MODEL);
}
