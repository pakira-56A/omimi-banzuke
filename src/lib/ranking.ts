import type { CategoryId, OshiPointId } from "@/lib/constants";
import type { Song } from "@/lib/songs";

// 投稿が新しい順に並べ替える（元の配列は変えない）
export function sortByNewest(songs: Song[]): Song[] {
  return [...songs].sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt));
}

// ある人の投稿だけにする（同じ名前の別人が混ざらないように、名前でなく users.id で見分ける）
export function songsPostedBy(songs: Song[], userId: string): Song[] {
  return songs.filter((song) => song.postedById === userId);
}

// 部門で分け、中毒ポイントはどれかに当てはまれば出す（未選択なら全部）。票の多い順、同じ票数は新しい順。
export function rankSongs(songs: Song[], category: CategoryId, oshiPoints: OshiPointId[]): Song[] {
  return songs
    .filter((song) => song.category === category)
    .filter((song) => oshiPoints.length === 0 || song.oshiPoints.some((point) => oshiPoints.includes(point)))
    .sort((a, b) => b.favoriteCount - a.favoriteCount || Date.parse(b.postedAt) - Date.parse(a.postedAt));
}

// 画面に出す順位。お気に入り数が同じ曲は同じ順位にして、次の曲はその人数ぶん飛ばす（1位が3曲なら、次は4位）。
// songs は rankSongs で並べ済み（お気に入り数の多い順）の物を渡す。
export function displayRanks(songs: Song[]): number[] {
  const ranks: number[] = [];
  songs.forEach((song, index) => {
    const tied = index > 0 && songs[index - 1].favoriteCount === song.favoriteCount;
    ranks.push(tied ? ranks[index - 1] : index + 1);
  });
  return ranks;
}
