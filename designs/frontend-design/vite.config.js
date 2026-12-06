import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Standalone redesign of the app (frontend-design). Shares the root package.json and node_modules.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  base: "./",
  publicDir: "../../public",
  build: { outDir: "build", emptyOutDir: true },
  test: { environment: "jsdom", setupFiles: "./src/setupTests.js" },
});
