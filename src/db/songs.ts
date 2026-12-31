import { and, desc, eq, isNotNull, isNull, sql, type SQL } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import type { OshiPointId } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { iconSrc } from "@/lib/user-icon";

import { favorites, songOshiPoints, songs, users } from "./schema";

// 曲を画面用の形で取る。お気に入りの数は favorites を数える。viewerId は見ている本人の users.id（未ログインなら null）。
// 投稿者から画面に渡すのは ID・名前・アイコンだけ（google_sub は取らない）。アイコンは画像そのものでなく、画像の URL にして渡す（iconSrc）。
// 通報で隠した投稿が混ざらないように、どの曲を取るか（visible か hidden）を必ず渡す
function songQuery(db: AppDb, viewerId: string | null, where: SQL | undefined) {
  const mine = and(eq(favorites.songId, songs.id), eq(favorites.userId, viewerId ?? ""));
  return db
    .select({
      id: songs.id,
      videoId: songs.youtubeVideoId,
      title: songs.title,
      channelTitle: songs.channelTitle,
      viewCount: songs.viewCount,
      startSeconds: songs.startSeconds,
      durationSeconds: songs.durationSeconds,
      postedById: users.id,
      postedBy: users.name,
      iconUrl: users.iconUrl,
      category: songs.category,
      comment: songs.comment,
      isSensitive: songs.sensitive,
      createdAt: songs.createdAt,
      favoriteCount: db.$count(favorites, eq(favorites.songId, songs.id)),
      myFavoriteCount: db.$count(favorites, mine),
      // 接続の種類で配列の返り方が変わらないように、「,」でつないだ文字列で受け取る
      oshiPoints: sql<string | null>`(select string_agg(${songOshiPoints.oshiPoint}::text, ',') from ${songOshiPoints} where ${songOshiPoints.songId} = ${songs.id})`,
    })
    .from(songs)
    .innerJoin(users, eq(users.id, songs.userId))
    .where(where)
    .$dynamic();
}

type SongRecord = Awaited<ReturnType<typeof songQuery>>[number];

function toSong({ iconUrl, channelTitle, viewCount, startSeconds, durationSeconds, comment, createdAt, favoriteCount, myFavoriteCount, oshiPoints, ...rest }: SongRecord): Song {
  return {
    ...rest,
    postedByIconUrl: iconSrc(rest.postedById, iconUrl) ?? undefined,
    channel: channelTitle ?? undefined,
    viewCount: viewCount ?? undefined,
    startSeconds: startSeconds ?? undefined,
    durationSeconds: durationSeconds ?? undefined,
    comment: comment ?? undefined,
    postedAt: createdAt.toISOString(),
    favoriteCount: Number(favoriteCount),
    isFavorite: Number(myFavoriteCount) > 0,
    oshiPoints: (oshiPoints?.split(",") ?? []) as OshiPointId[],
  };
}

const visible = isNull(songs.hiddenAt);

// 見えている全部の投稿（新しい順）
export async function selectSongs(db: AppDb, viewerId: string | null): Promise<Song[]> {
  const rows = await songQuery(db, viewerId, visible).orderBy(desc(songs.createdAt), desc(songs.id));
  return rows.map(toSong);
}

// 1曲。無い曲と、通報で隠した曲は undefined
export async function selectSongById(db: AppDb, id: string, viewerId: string | null): Promise<Song | undefined> {
  const [row] = await songQuery(db, viewerId, and(eq(songs.id, id), visible));
  return row && toSong(row);
}

// 他人の、見えている投稿かを確かめる（お気に入りと通報の相手）。無い・隠れている投稿は "songNotFound"、自分の投稿は "ownSong"。
// 1分の回数を使う前に呼ぶので、断る操作では回数が減らない
export async function checkOthersSong(db: AppDb, songId: string, userId: string): Promise<"ok" | "songNotFound" | "ownSong"> {
  const [song] = await db.select({ userId: songs.userId }).from(songs).where(and(eq(songs.id, songId), visible));
  if (!song) return "songNotFound";
  return song.userId === userId ? "ownSong" : "ok";
}

// 通報で隠した投稿（隠したのが新しい順）。オーナーの画面だけで使う
export async function selectHiddenSongs(db: AppDb): Promise<Song[]> {
  const rows = await songQuery(db, null, isNotNull(songs.hiddenAt)).orderBy(desc(songs.hiddenAt), desc(songs.id));
  return rows.map(toSong);
}
