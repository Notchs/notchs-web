import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

/** Unit and component tests: `npm test`. Pages are checked in a real browser. */
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
  },
});
