import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Next.js と同じ読み方で .env.local などを読む（接続先はリポジトリに入れない）
loadEnvConfig(process.cwd());

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // db:generate は接続しないので、DATABASE_URL が無くても動く。db:migrate は接続先が要る
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
