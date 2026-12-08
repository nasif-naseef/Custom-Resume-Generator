import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["test/**/*.test.js"],
    // Rendering starts a real browser; give it room on slow machines.
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});
