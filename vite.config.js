import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync } from "node:fs";

// The landing page's kit loads these at run time with
// import(new URL(..., import.meta.url)). Vite bundles the kit's entry script
// into build/assets/, so the folders it reaches for must sit beside it there.
const LANDING_RUNTIME = ["effects", "ui", "moments"];
const copyLandingRuntime = () => ({
  name: "copy-landing-runtime",
  apply: "build",
  closeBundle() {
    for (const dir of LANDING_RUNTIME) {
      cpSync(`welcome/assets/${dir}`, `build/assets/${dir}`, { recursive: true });
    }
  },
});

export default defineConfig({
  plugins: [react(), copyLandingRuntime()],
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
