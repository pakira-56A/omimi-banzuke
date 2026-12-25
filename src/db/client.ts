import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";

import type { AppDb } from "@/lib/auth/users";

import * as schema from "./schema";

type Db = NeonHttpDatabase<typeof schema>;

// 複数のテーブルへまとめて書く処理に渡す形。テストの PGlite には batch が無いので、test-db.ts が同じ動きの物を足す
export type BatchDb = AppDb & Pick<Db, "batch">;

let db: Db | undefined;

// 複数のテーブルへまとめて書くときは db.batch([...]) を使う。この接続（neon-http）は db.transaction() が実行時に必ず例外になる
// （型では呼べて、テストの PGlite でも通るので、本番でだけ落ちる）
// 接続は、最初に使うときまで作らない（DATABASE_URL が無い build・CI でも、読み込んだだけでは落ちない）
export function getDb(): Db {
  if (db) return db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL が設定されていません（.env.example を見て .env.local に書く）");
  }

  db = drizzle(neon(url), { schema });
  return db;
}
