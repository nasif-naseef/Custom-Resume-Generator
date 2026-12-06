import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cpSync } from "node:fs";
import { fileURLToPath } from "node:url";

// The web app lives in app/; the rest of the repo is the Claude plugin.
const here = (path) => fileURLToPath(new URL(path, import.meta.url));

// The landing page's kit loads these at run time with
// import(new URL(..., import.meta.url)). Vite bundles the kit's entry script
// into build/assets/, so the folders it reaches for must sit beside it there.
const LANDING_RUNTIME = ["effects", "ui", "moments"];
const copyLandingRuntime = () => ({
  name: "copy-landing-runtime",
  apply: "build",
  closeBundle() {
    for (const dir of LANDING_RUNTIME) {
      cpSync(here(`app/welcome/assets/${dir}`), here(`build/assets/${dir}`), { recursive: true });
    }
  },
});

export default defineConfig({
  root: here("app"),
  plugins: [react(), copyLandingRuntime()],
  // Relative asset paths so the build works under the GitHub Pages sub-path.
  base: "./",
  build: {
    outDir: here("build"),
    emptyOutDir: true,
    // Two pages: the app (index.html) and the landing page (welcome/index.html).
    rollupOptions: { input: { app: here("app/index.html"), welcome: here("app/welcome/index.html") } },
  },
  test: {
    environment: "jsdom",
    setupFiles: here("app/src/setupTests.js"),
    // Tests are found under app/ only; designs/ has its own configs and test runs.
    exclude: ["**/node_modules/**"],
  },
});
