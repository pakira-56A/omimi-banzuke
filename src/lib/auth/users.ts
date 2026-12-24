import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

import * as schema from "@/db/schema";

// 本番の Neon とテストの PGlite のどちらでも渡せる形
export type AppDb = PgDatabase<PgQueryResultHKT, typeof schema>;

type GoogleProfile = { googleSub: string; name: string; iconUrl: string | null };

// Google の番号（sub）で1人1行。初めてなら登録し、2回目以降は同じ行を返す。
// 名前とアイコンは本人がマイページで変えるので、2回目以降のログインでは Google の値で上書きしない
export async function findOrCreateUser(db: AppDb, profile: GoogleProfile) {
  const [created] = await db
    .insert(schema.users)
    .values(profile)
    .onConflictDoNothing({ target: schema.users.googleSub })
    .returning();
  if (created) return created;

  const [existing] = await db.select().from(schema.users).where(eq(schema.users.googleSub, profile.googleSub));
  return existing;
}
