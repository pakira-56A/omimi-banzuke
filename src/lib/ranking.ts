import type { CategoryId, OshiPointId } from "@/lib/constants";
import type { Song } from "@/lib/songs";

// 部門で分け、推しポイントはどれかに当てはまれば出す（未選択なら全部）。票の多い順、同じ票数は新しい順。
export function rankSongs(songs: Song[], category: CategoryId, oshiPoints: OshiPointId[]): Song[] {
  return songs
    .filter((song) => song.category === category)
    .filter((song) => oshiPoints.length === 0 || song.oshiPoints.some((point) => oshiPoints.includes(point)))
    .sort((a, b) => b.favoriteCount - a.favoriteCount || Date.parse(b.postedAt) - Date.parse(a.postedAt));
}
