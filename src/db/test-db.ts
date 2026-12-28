import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import type { BatchDb } from "./client";
import * as schema from "./schema";

// テスト用。本物の Neon にはつながず、メモリ上の Postgres（PGlite）に drizzle/ のマイグレーションを流して返す
export async function createTestDb() {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });

  // 本番（neon-http）の db.batch と同じく、全部入るか、1つも入らないかのどちらかにする。PGlite の drizzle には batch が無い
  const batch = async (queries: readonly PromiseLike<unknown>[]) => {
    const results: unknown[] = [];
    await client.exec("begin");
    try {
      for (const query of queries) results.push(await query);
      await client.exec("commit");
    } catch (error) {
      await client.exec("rollback");
      throw error;
    }
    return results;
  };
  return Object.assign(db, { batch: batch as unknown as BatchDb["batch"] });
}

export type TestDb = Awaited<ReturnType<typeof createTestDb>>;

// ID の欄に送られうる、文字列でない値と空の文字（操作が断ることを確かめる）
export const BAD_IDS: [string, unknown][] = [
  ["数", 1],
  ["オブジェクト", {}],
  ["配列", ["a"]],
  ["null", null],
  ["空の文字", ""],
];
