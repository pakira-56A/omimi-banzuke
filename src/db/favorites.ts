import { and, eq, isNull, lt, sql } from "drizzle-orm";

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

// お気に入りに付ける。無い曲・通報で隠した曲・自分の投稿には付けない。もう付いていれば何も変わらない（1人1曲1件）
export async function addFavorite(db: AppDb, userId: string, songId: string): Promise<"done" | "songNotFound" | "ownSong"> {
  const [song] = await db.select({ userId: songs.userId }).from(songs).where(and(eq(songs.id, songId), isNull(songs.hiddenAt)));
  if (!song) return "songNotFound";
  if (song.userId === userId) return "ownSong";
  await db.insert(favorites).values({ userId, songId }).onConflictDoNothing();
  return "done";
}

// お気に入りを外す。付いていなければ何も変わらない
export async function removeFavorite(db: AppDb, userId: string, songId: string) {
  await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.songId, songId)));
}
