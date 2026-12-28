import { and, eq, isNull, lt, ne, sql } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import { LIMITS } from "@/lib/constants";

import { favorites, favoriteUsages, songs } from "./schema";
import { dropOlderUsages, usageWindow } from "./usage-window";

// お気に入りを付ける・外す1回分を使う。今の1分の区切りでもう上限まで使っていたら、使わずに false。
// 数えるのと上限の判定を1つの SQL でするので、同時に押しても上限を超えない
export async function takeFavoriteChange(db: AppDb, userId: string, now: Date): Promise<boolean> {
  const windowStart = usageWindow(now);
  const [usage] = await db
    .insert(favoriteUsages)
    .values({ userId, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: [favoriteUsages.userId, favoriteUsages.windowStart],
      set: { count: sql`${favoriteUsages.count} + 1` },
      setWhere: sql`${favoriteUsages.count} < ${LIMITS.favoriteChangesPerUserPerMinute}`,
    })
    .returning({ count: favoriteUsages.count });
  if (!usage) return false;
  // 区切りが変わった最初の1回だけ、その人の古い行を消す（行をためない）
  if (usage.count === 1) {
    const older = and(eq(favoriteUsages.userId, userId), lt(favoriteUsages.windowStart, windowStart));
    await dropOlderUsages("favorite_usages", () => db.delete(favoriteUsages).where(older));
  }
  return true;
}

// お気に入りに付ける。もう付いていれば何も変わらない（1人1曲1件）。
// 断る文を決めるのは、回数を使う前の checkOthersSong。ここでも、他人の見えている投稿のときだけ入れる
// （確かめた直後に隠れた・消えた曲には、行を入れない）
export async function addFavorite(db: AppDb, userId: string, songId: string): Promise<void> {
  const othersVisibleSong = db
    .select({ userId: sql<string>`${userId}::text`.as("user_id"), songId: songs.id, createdAt: sql<Date>`now()`.as("created_at") })
    .from(songs)
    .where(and(eq(songs.id, songId), isNull(songs.hiddenAt), ne(songs.userId, userId)));
  await db.insert(favorites).select(othersVisibleSong).onConflictDoNothing();
}

// お気に入りを外す。付いていなければ何も変わらない
export async function removeFavorite(db: AppDb, userId: string, songId: string) {
  await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.songId, songId)));
}
