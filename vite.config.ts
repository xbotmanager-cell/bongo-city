import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Relative base on purpose: Capacitor serves the bundle from the app
// itself, and the same dist/ also works from any static folder or a
// file:// open. No absolute paths, no CDN, no network at runtime.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    assetsDir: "assets",
    // The whole country is procedural code; one honest chunk beats a
    // loading waterfall on a low-end phone. The loading screen already
    // covers the real work.
    chunkSizeWarningLimit: 4096,
    target: "es2022",
    sourcemap: false,
  },
});
