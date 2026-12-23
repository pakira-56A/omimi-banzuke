import { MOCK_FAVORITE_SONG_IDS, type CategoryId, ListenOrderId, ListenTargetId, OshiPointId } from "@/lib/constants";
import type { Song } from "@/lib/songs";

export type ListenFilter = {
  categories: CategoryId[]; // 空ならすべて
  oshiPoints: OshiPointId[]; // 空ならすべて（どれかに当てはまれば対象）
  target: ListenTargetId;
  order: ListenOrderId;
  excludeMine: boolean;
  excludeFavorites: boolean;
};

export const DEFAULT_LISTEN_FILTER: ListenFilter = {
  categories: [],
  oshiPoints: [],
  target: "all",
  order: "shuffle",
  excludeMine: false,
  excludeFavorites: false,
};

const TOP_COUNT = 5;

function byFavoriteCount(a: Song, b: Song): number {
  return b.favoriteCount - a.favoriteCount || Date.parse(b.postedAt) - Date.parse(a.postedAt);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// 絞り込んだ曲を、再生する順に並べて返す。TOP5 は絞り込んだ後の部門ごとではなく全体の上位5曲。
export function pickListenSongs(songs: Song[], filter: ListenFilter, myName: string): Song[] {
  const matched = songs
    .filter((song) => filter.categories.length === 0 || filter.categories.includes(song.category))
    .filter((song) => filter.oshiPoints.length === 0 || song.oshiPoints.some((point) => filter.oshiPoints.includes(point)))
    .filter((song) => !filter.excludeMine || song.postedBy !== myName)
    .filter((song) => !filter.excludeFavorites || !(MOCK_FAVORITE_SONG_IDS as readonly string[]).includes(song.id));
  const targets = filter.target === "top5" ? [...matched].sort(byFavoriteCount).slice(0, TOP_COUNT) : matched;
  if (filter.order === "shuffle") return shuffle(targets);
  const oldestFirst = [...targets].sort((a, b) => Date.parse(a.postedAt) - Date.parse(b.postedAt));
  return filter.order === "newest" ? oldestFirst.reverse() : oldestFirst;
}
