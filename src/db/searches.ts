import { and, eq, gt, lte, sql } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import { LIMITS } from "@/lib/constants";
import { japanDay } from "@/lib/japan-day";
import type { VideoSearchResult } from "@/lib/youtube-api";

import { searchCaches, searchUsages } from "./schema";

const DAILY_LIMIT = LIMITS.searchesPerUserPerDay;

const usageOf = (userId: string, now: Date) => and(eq(searchUsages.userId, userId), eq(searchUsages.day, japanDay(now)));
const cacheLimit = (now: Date) => new Date(now.getTime() - LIMITS.searchCacheHours * 60 * 60 * 1000);

export async function selectSearchesLeft(db: AppDb, userId: string, now: Date): Promise<number> {
  const [usage] = await db.select({ count: searchUsages.count }).from(searchUsages).where(usageOf(userId, now));
  return DAILY_LIMIT - (usage?.count ?? 0);
}

// 1回分を使い、残りの回数を返す。使い切っていたら null。
// 数えるのと上限の判定を1つの SQL でするので、同時に押しても上限を超えない
export async function takeSearch(db: AppDb, userId: string, now: Date): Promise<number | null> {
  const [usage] = await db
    .insert(searchUsages)
    .values({ userId, day: japanDay(now), count: 1 })
    .onConflictDoUpdate({
      target: [searchUsages.userId, searchUsages.day],
      set: { count: sql`${searchUsages.count} + 1` },
      setWhere: sql`${searchUsages.count} < ${DAILY_LIMIT}`,
    })
    .returning({ count: searchUsages.count });
  return usage ? DAILY_LIMIT - usage.count : null;
}

// 動画の情報を聞く1回分を使う。使った回数がもう max 以上なら、使わずに false。検索の回数とは別に数え、takeSearch と同じく1つの SQL で判定する
export async function takeVideoLookup(db: AppDb, userId: string, max: number, now: Date): Promise<boolean> {
  const taken = await db
    .insert(searchUsages)
    .values({ userId, day: japanDay(now), count: 0, videoLookups: 1 })
    .onConflictDoUpdate({
      target: [searchUsages.userId, searchUsages.day],
      set: { videoLookups: sql`${searchUsages.videoLookups} + 1` },
      setWhere: sql`${searchUsages.videoLookups} < ${max}`,
    })
    .returning({ day: searchUsages.day });
  return taken.length > 0;
}

// YouTube に検索を断られたとき（枠切れ）に、使った1回分を戻す
export async function returnSearch(db: AppDb, userId: string, now: Date) {
  await db.update(searchUsages).set({ count: sql`greatest(${searchUsages.count} - 1, 0)` }).where(usageOf(userId, now));
}

export async function selectCachedSearch(db: AppDb, keyword: string, now: Date): Promise<VideoSearchResult | undefined> {
  const [row] = await db
    .select({ result: searchCaches.result })
    .from(searchCaches)
    .where(and(eq(searchCaches.keyword, keyword), gt(searchCaches.fetchedAt, cacheLimit(now))));
  return row?.result;
}

// 検索結果をためる。期限切れの行はここで消す（YouTube から取った情報を30日より長く持たないため）
export async function saveCachedSearch(db: AppDb, keyword: string, result: VideoSearchResult, now: Date) {
  await db.delete(searchCaches).where(lte(searchCaches.fetchedAt, cacheLimit(now)));
  await db
    .insert(searchCaches)
    .values({ keyword, result, fetchedAt: now })
    .onConflictDoUpdate({ target: searchCaches.keyword, set: { result, fetchedAt: now } });
}
