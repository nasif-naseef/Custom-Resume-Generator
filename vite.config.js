import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works under the GitHub Pages sub-path.
  base: "./",
  build: { outDir: "build" },
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.js",
    // The redesigns under designs/ have their own configs and test runs.
    exclude: ["**/node_modules/**", "designs/**"],
  },
});
