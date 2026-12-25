import { and, count, eq, gte, isNotNull, isNull, lt, sql } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import { LIMITS } from "@/lib/constants";

import type { BatchDb } from "./client";
import { reportUsages, songReports, songs } from "./schema";

const WINDOW_MS = 60 * 1000;
export const reportWindow = (now: Date) => new Date(Math.floor(now.getTime() / WINDOW_MS) * WINDOW_MS);

// 通報1回分を使う。今の1分の区切りでもう上限まで使っていたら、使わずに false。
// 数えるのと上限の判定を1つの SQL でするので、同時に押しても上限を超えない
export async function takeReport(db: AppDb, lineKey: string, windowStart: Date): Promise<boolean> {
  const [usage] = await db
    .insert(reportUsages)
    .values({ lineKey, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: [reportUsages.lineKey, reportUsages.windowStart],
      set: { count: sql`${reportUsages.count} + 1` },
      setWhere: sql`${reportUsages.count} < ${LIMITS.reportsPerUserPerMinute}`,
    })
    .returning({ count: reportUsages.count });
  if (!usage) return false;
  // だれの分でも、前の区切りの行はもう使わないので消す（行をためない）
  if (usage.count === 1) await db.delete(reportUsages).where(lt(reportUsages.windowStart, windowStart));
  return true;
}

// その人がその投稿をもう通報しているか（曲のページの「通報済み」の表示に使う）。key は reportKey(users.id, 曲の ID)
export async function hasReported(db: AppDb, songId: string, key: string): Promise<boolean> {
  const [report] = await db
    .select({ songId: songReports.songId })
    .from(songReports)
    .where(and(eq(songReports.songId, songId), eq(songReports.lineKey, key)));
  return report !== undefined;
}

// 通報を1件入れ、たまっていたら隠す。同じ人・同じ投稿の2回目からは増えない。自分の投稿は入れずに "ownSong" を返す。
// 入れる・隠すを batch で1つにまとめないこと。まとめると、同時に来た通報がお互いの1件を見られず、3件あるのに隠れない。
// 別々なら、最後に入った通報の「隠す」が必ず全部の件数を見る
export async function addReport(
  db: AppDb,
  songId: string,
  reporterId: string,
  lineKey: string,
): Promise<"reported" | "hidden" | "songNotFound" | "ownSong"> {
  const [song] = await db.select({ userId: songs.userId }).from(songs).where(and(eq(songs.id, songId), isNull(songs.hiddenAt)));
  if (!song) return "songNotFound";
  if (song.userId === reporterId) return "ownSong";
  await db.insert(songReports).values({ songId, lineKey }).onConflictDoNothing();

  const reportCount = db.select({ count: count() }).from(songReports).where(eq(songReports.songId, songId));
  const hidden = await db
    .update(songs)
    .set({ hiddenAt: new Date() })
    .where(and(eq(songs.id, songId), isNull(songs.hiddenAt), gte(sql`(${reportCount})`, LIMITS.reportsToHide)))
    .returning({ id: songs.id });
  return hidden.length > 0 ? "hidden" : "reported";
}

// 隠した投稿を元に戻す。通報の記録も消すので、古い通報ですぐ隠れ直さない（次に隠れるのは、また3件たまったとき）
export async function restoreSong(db: BatchDb, songId: string) {
  const hiddenSong = db.select({ id: songs.id }).from(songs).where(and(eq(songs.id, songId), isNotNull(songs.hiddenAt)));
  await db.batch([
    db.delete(songReports).where(sql`${songReports.songId} in (${hiddenSong})`),
    db.update(songs).set({ hiddenAt: null }).where(eq(songs.id, songId)),
  ]);
}

// 隠した投稿を完全に消す。見えている投稿は消さない。通報の記録・お気に入り・中毒ポイントは、DB のきまり（cascade）で一緒に消える
export async function deleteHiddenSong(db: AppDb, songId: string) {
  await db.delete(songs).where(and(eq(songs.id, songId), isNotNull(songs.hiddenAt)));
}
