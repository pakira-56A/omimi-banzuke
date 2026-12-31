import { and, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";

import type { AppDb } from "@/lib/auth/users";
import type { OshiPointId } from "@/lib/constants";
import type { PostFields } from "@/lib/post-input";

import type { BatchDb } from "./client";
import { createId } from "./id";
import { favorites, songOshiPoints, songs } from "./schema";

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

// normalizeForSearch（search-text.ts）と同じ形に、DB の中で曲名をそろえる。translate は、from の字を to の同じ位置の字に替え、
// to に相手が無い字（ここでは空白）は消す。空白は JS の \s と同じ字を並べる（Postgres の \s は、設定しだいで全角空白などを拾わない）
const KATAKANA = Array.from({ length: 0x30f6 - 0x30a1 + 1 }, (_, i) => String.fromCharCode(0x30a1 + i)).join("");
const HIRAGANA = Array.from(KATAKANA, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60)).join("");
const SPACES = "\t\n\v\f\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff";
const searchTitle = sql`translate(lower(normalize(${songs.title}, NFKC)), ${KATAKANA + SPACES}, ${HIRAGANA})`;

// 曲名に key（normalizeForSearch でそろえ済みの検索語）を含む曲を、limit 件まで返す。通報で隠した投稿は出さない。
// LIKE でなく strpos で比べるので、検索語の % や _ もただの字として扱う。isFavorite は、userId の人がお気に入りにしているか
export function selectSongsByTitle(db: AppDb, key: string, limit: number, userId: string) {
  return db
    .select({
      id: songs.id,
      title: songs.title,
      videoId: songs.youtubeVideoId,
      channel: songs.channelTitle,
      isFavorite: sql<boolean>`exists (select 1 from ${favorites} where ${favorites.songId} = ${songs.id} and ${favorites.userId} = ${userId})`,
    })
    .from(songs)
    .where(and(isNull(songs.hiddenAt), sql`strpos(${searchTitle}, ${key}) > 0`))
    .limit(limit);
}

type NewSong = PostFields & { videoId: string; title: string; channel: string; viewCount: number; startSeconds?: number; durationSeconds?: number; userId: string };

// 曲と中毒ポイントを一緒に入れる。同じ動画がすでにあれば入れずに、その曲の ID を返す（ほぼ同時に2人が投稿しても、DB の重複禁止で1つになる）
export async function insertSong(db: BatchDb, song: NewSong): Promise<{ duplicateId?: string }> {
  const id = createId();
  const { videoId, title, channel, viewCount, startSeconds, durationSeconds, category, comment, sensitive, userId, oshiPoints } = song;
  try {
    await db.batch([
      db.insert(songs).values({ id, youtubeVideoId: videoId, title, channelTitle: channel, viewCount, startSeconds, durationSeconds, category, comment, sensitive, userId }),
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

// 投稿者が編集・削除できる投稿か（本人の物で、通報で隠れていない）
const editableBy = (songId: string, userId: string) => and(eq(songs.id, songId), eq(songs.userId, userId), isNull(songs.hiddenAt));

// 部門・中毒ポイント・ひとこと・センシティブの印を入れ替える。断る理由の出し分けは、呼ぶ側が guards.ts の requireSongOwner で先に済ませる。
// その確認のあとに隠れた・消えた投稿は、中毒ポイントも含めて何も変えずに false
export async function updateSong(db: BatchDb, songId: string, userId: string, { category, comment, sensitive, oshiPoints }: PostFields): Promise<boolean> {
  const editable = editableBy(songId, userId);
  const editableId = db.select({ id: songs.id }).from(songs).where(editable);
  // batch は途中の結果を見て止められないので、中毒ポイントの削除と追加も、編集できる投稿のときだけ当たる SQL にする
  const points = sql.join(oshiPoints.map((point) => sql`${point}`), sql`, `);
  const newPoints = db
    .select({ songId: songs.id, oshiPoint: sql<OshiPointId>`unnest(array[${points}]::oshi_point[])`.as("oshi_point") })
    .from(songs)
    .where(editable);
  const [, updated] = await db.batch([
    // 曲の行を先に押さえて、下の3つの途中で「隠す」「戻す」が割り込まないようにする
    db.select({ id: songs.id }).from(songs).where(eq(songs.id, songId)).for("update"),
    db.update(songs).set({ category, comment, sensitive }).where(editable).returning({ id: songs.id }),
    db.delete(songOshiPoints).where(inArray(songOshiPoints.songId, editableId)),
    db.insert(songOshiPoints).select(newPoints),
  ]);
  return updated.length > 0;
}

// お気に入り・中毒ポイント・通報の記録は、DB のきまり（cascade）で一緒に消える。通報で隠した投稿は、投稿者には消せない
export async function deleteSong(db: AppDb, songId: string, userId: string) {
  await db.delete(songs).where(editableBy(songId, userId));
}
