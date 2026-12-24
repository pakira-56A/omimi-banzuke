import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";

import * as schema from "./schema";

type Db = NeonHttpDatabase<typeof schema>;

let db: Db | undefined;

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
