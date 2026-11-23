import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

/**
 * vitest（spec B7）：本 epic 只對掌握狀態機純函數核與 AI 生成核寫單測
 * （AD-8 / AD-5）。alias "@" 對齊 tsconfig paths（src/*）。
 * 注意：test gate 註冊進 package.json `spec` 鏈由 merger 在 epic 收尾統一做
 * （避免與 Lane B 的 gate 行衝突），本倉現階段僅 `npx vitest run` 可運行。
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
