import { MOCK_FAVORITE_SONG_IDS, type CategoryId, ListenFavoriteId, ListenOrderId, OshiPointId } from "@/lib/constants";
import type { Song } from "@/lib/songs";

export type ListenFilter = {
  categories: CategoryId[]; // 空ならすべて
  oshiPoints: OshiPointId[]; // 空ならすべて（どれかに当てはまれば対象）
  order: ListenOrderId;
  favorites: ListenFavoriteId; // all=絞らない／only=お気に入りだけ／exclude=お気に入りを除く
  excludeMine: boolean;
};

export const DEFAULT_LISTEN_FILTER: ListenFilter = {
  categories: [],
  oshiPoints: [],
  order: "shuffle",
  favorites: "all",
  excludeMine: false,
};

function byFavoriteCount(a: Song, b: Song): number {
  return b.favoriteCount - a.favoriteCount || Date.parse(b.postedAt) - Date.parse(a.postedAt);
}

function isFavorite(song: Song): boolean {
  return (MOCK_FAVORITE_SONG_IDS as readonly string[]).includes(song.id);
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
export function pickListenSongs(songs: Song[], filter: ListenFilter, myName: string): Song[] {
  const matched = songs
    .filter((song) => filter.categories.length === 0 || filter.categories.includes(song.category))
    .filter((song) => filter.oshiPoints.length === 0 || song.oshiPoints.some((point) => filter.oshiPoints.includes(point)))
    .filter((song) => filter.favorites === "all" || isFavorite(song) === (filter.favorites === "only"))
    .filter((song) => !filter.excludeMine || song.postedBy !== myName);
  if (filter.order === "shuffle") return shuffle(matched);
  if (filter.order === "popular") return [...matched].sort(byFavoriteCount);
  return [...matched].sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
}
