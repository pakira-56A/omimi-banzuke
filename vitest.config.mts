import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // メモリ上の Postgres（PGlite）は、立ち上げに数秒かかる。混んだ PC や CI で既定の5秒を超えて落ちないようにする
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
