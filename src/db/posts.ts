import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import type { PostFields } from "@/lib/post-input";

import type { BatchDb } from "./client";
import { createId } from "./id";
import { songOshiPoints, songs } from "./schema";

const pointRows = (songId: string, points: PostFields["oshiPoints"]) => points.map((oshiPoint) => ({ songId, oshiPoint }));

// 投稿済みの動画だけを「動画ID → 曲のID」で返す。通報で隠した投稿も入る（同じ動画は投稿できないまま）
export async function findPostedSongIds(db: AppDb, videoIds: string[]): Promise<Map<string, string>> {
  if (videoIds.length === 0) return new Map();
  const rows = await db
    .select({ id: songs.id, videoId: songs.youtubeVideoId })
    .from(songs)
    .where(inArray(songs.youtubeVideoId, videoIds));
  return new Map(rows.map((row) => [row.videoId, row.id]));
}

// 通報で隠した投稿か（隠した曲のページへは案内しない）
export async function isSongHidden(db: AppDb, songId: string): Promise<boolean> {
  const [row] = await db.select({ id: songs.id }).from(songs).where(and(eq(songs.id, songId), isNotNull(songs.hiddenAt)));
  return row !== undefined;
}

export function selectSongTitles(db: AppDb) {
  return db.select({ id: songs.id, title: songs.title }).from(songs).where(isNull(songs.hiddenAt));
}

type NewSong = PostFields & { videoId: string; title: string; channel: string; viewCount: number; userId: string };

// 曲と中毒ポイントを一緒に入れる。同じ動画がすでにあれば入れずに、その曲の ID を返す（ほぼ同時に2人が投稿しても、DB の重複禁止で1つになる）
export async function insertSong(db: BatchDb, song: NewSong): Promise<{ duplicateId?: string }> {
  const id = createId();
  const { videoId, title, channel, viewCount, category, comment, userId, oshiPoints } = song;
  try {
    await db.batch([
      db.insert(songs).values({ id, youtubeVideoId: videoId, title, channelTitle: channel, viewCount, category, comment, userId }),
      db.insert(songOshiPoints).values(pointRows(id, oshiPoints)),
    ]);
    return {};
  } catch (error) {
    const duplicateId = (await findPostedSongIds(db, [videoId])).get(videoId);
    if (!duplicateId) throw error;
    // 保存はできていて、DB からの返事だけが届かなかった（batch は全部入るか1つも入らないかなので、中毒ポイントも入っている）
    if (duplicateId === id) return {};
    return { duplicateId };
  }
}

// 部門・中毒ポイント・ひとことを入れ替える。持ち主の確認は、呼ぶ側が guards.ts の requireSongOwner で先に済ませる
export async function updateSong(db: BatchDb, songId: string, { category, comment, oshiPoints }: PostFields) {
  await db.batch([
    db.update(songs).set({ category, comment }).where(eq(songs.id, songId)),
    db.delete(songOshiPoints).where(eq(songOshiPoints.songId, songId)),
    db.insert(songOshiPoints).values(pointRows(songId, oshiPoints)),
  ]);
}

// お気に入り・中毒ポイント・通報の記録は、DB のきまり（cascade）で一緒に消える。通報で隠した投稿は、投稿者には消せない
export async function deleteSong(db: AppDb, songId: string, userId: string) {
  await db.delete(songs).where(and(eq(songs.id, songId), eq(songs.userId, userId), isNull(songs.hiddenAt)));
}
