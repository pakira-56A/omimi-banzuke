import { MOCK_FAVORITE_SONG_IDS, MOCK_MY_SONG_IDS, type CategoryId, ListenOrderId, ListenTargetId, OshiPointId } from "@/lib/constants";
import type { Song } from "@/lib/songs";

export type ListenFilter = {
  categories: CategoryId[]; // 空ならすべて
  oshiPoints: OshiPointId[]; // 空ならすべて（どれかに当てはまれば対象）
  order: ListenOrderId;
  target: ListenTargetId; // all=全投稿／favorites=お気に入りだけ／mine=自分の投稿だけ／user=その投稿者の投稿だけ
  // 対象と同じものを除外すると0曲になるので、target が mine なら excludeMine、favorites なら excludeFavorites は false にしておく
  excludeMine: boolean;
  excludeFavorites: boolean;
};

export const DEFAULT_LISTEN_FILTER: ListenFilter = {
  categories: [],
  oshiPoints: [],
  order: "shuffle",
  target: "all",
  excludeMine: false,
  excludeFavorites: false,
};

function byFavoriteCount(a: Song, b: Song): number {
  return b.favoriteCount - a.favoriteCount || Date.parse(b.postedAt) - Date.parse(a.postedAt);
}

function isFavorite(song: Song): boolean {
  return (MOCK_FAVORITE_SONG_IDS as readonly string[]).includes(song.id);
}

// 自分の投稿かどうか。マイページの一覧と同じ決め方（モックの自分の投稿のID）にそろえる
function isMine(song: Song): boolean {
  return (MOCK_MY_SONG_IDS as readonly string[]).includes(song.id);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// 絞り込んだ曲を、再生する順（シャッフル／人気順／新着順）に並べて返す。人気順は、お気に入りの多い順で、同じ数は新しい順。
// userName は、対象「<投稿者の名前>の投稿」で絞る投稿者の名前（投稿者のページで開いたときだけ渡す）。
export function pickListenSongs(songs: Song[], filter: ListenFilter, userName?: string): Song[] {
  const matched = songs
    .filter((song) => filter.categories.length === 0 || filter.categories.includes(song.category))
    .filter((song) => filter.oshiPoints.length === 0 || song.oshiPoints.some((point) => filter.oshiPoints.includes(point)))
    .filter((song) => filter.target !== "favorites" || isFavorite(song))
    .filter((song) => filter.target !== "mine" || isMine(song))
    .filter((song) => filter.target !== "user" || song.postedBy === userName)
    .filter((song) => !filter.excludeMine || !isMine(song))
    .filter((song) => !filter.excludeFavorites || !isFavorite(song));
  if (filter.order === "shuffle") return shuffle(matched);
  if (filter.order === "popular") return [...matched].sort(byFavoriteCount);
  return [...matched].sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
}
