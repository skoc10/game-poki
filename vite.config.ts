import { defineConfig } from "vitest/config";

export default defineConfig({
  // Göreli yollar: oyun GitHub Pages'te alt klasörden (/game-poki/) de açılır.
  base: "./",
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 6000,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
