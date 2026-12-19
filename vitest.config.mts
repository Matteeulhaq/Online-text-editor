import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Vite 8+ resolves TS path aliases natively (replaces vite-tsconfig-paths plugin)
    tsconfigPaths: true,
  } as never,
  test: {
    environment: "jsdom",
  },
});
