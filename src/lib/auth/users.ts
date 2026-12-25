import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

import * as schema from "@/db/schema";
import { DEFAULT_USER_NAME, INITIAL_USER_NAME_MAX_LENGTH } from "@/lib/constants";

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

// 最初のユーザー名は Google の登録名。長ければ上限の字数で切り、空なら仮の名前にする（本人がマイページで変えられる）
export function initialUserName(googleName: string | null | undefined) {
  return cutName(googleName?.trim() ?? "").trim() || DEFAULT_USER_NAME;
}

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

// 入力欄と同じ数え方（length）で上限に収める。絵文字などは途中で切らず、入りきらなければ丸ごと外す
function cutName(text: string) {
  let kept = "";
  for (const { segment } of segmenter.segment(text)) {
    if (kept.length + segment.length > INITIAL_USER_NAME_MAX_LENGTH) break;
    kept += segment;
  }
  return kept;
}
