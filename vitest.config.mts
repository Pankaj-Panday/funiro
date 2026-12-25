import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  // The same "@/..." imports as the app (tsconfig paths).
  resolve: { alias: { "@": path.resolve(import.meta.dirname, ".") } },
  test: {
    // Unit tests for plain logic; nothing here needs a browser.
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules", ".next"],
  },
});
