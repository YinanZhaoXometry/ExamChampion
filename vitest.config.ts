import path from "node:path";

import { defineConfig } from "vitest/config";

// Node environment, unit tests beside the feature code (math-champion prior
// art): no database, component, or e2e tests. The seam is each domain's pure
// functions (spec, Testing Decisions).
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
