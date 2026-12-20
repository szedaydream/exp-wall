import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const GITHUB_PAGES_BASE = "/exp-wall/";

export default defineConfig(({ command, isPreview }) => ({
  // Dev server stays at /; production builds and previews are served from
  // https://szedaydream.github.io/exp-wall/.
  base: command === "build" || isPreview ? GITHUB_PAGES_BASE : "/",
  plugins: [react()],
  build: {
    // 主包包含 Three.js r128 与 GSAP，约 900 KB，属于预期体积
    chunkSizeWarningLimit: 1000,
  },
}));
