import { defineConfig } from "vitest/config";

/**
 * vitest（spec B7）：本 epic 只對掌握狀態機純函數核寫單測（AD-8）。
 * 注意：test gate 註冊進 package.json `spec` 鏈由 merger 在 epic 收尾統一做
 * （避免與 Lane B 的 gate 行衝突），本倉現階段僅 `npx vitest run` 可運行。
 */
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
