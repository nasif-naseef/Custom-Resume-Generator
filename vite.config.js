import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works under the GitHub Pages sub-path.
  base: "./",
  build: {
    outDir: "build",
    // Two pages: the app (index.html) and the landing page (welcome/index.html).
    rollupOptions: { input: { app: "index.html", welcome: "welcome/index.html" } },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.js",
    // The redesigns under designs/ have their own configs and test runs.
    exclude: ["**/node_modules/**", "designs/**"],
  },
});
