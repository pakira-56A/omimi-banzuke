import type { CategoryId, OshiPointId } from "@/lib/constants";

export type Song = {
  id: string;
  videoId: string; // YouTube の動画 ID（サムネイル・再生に使う）
  title: string; // YouTube の動画タイトルそのまま
  channel?: string; // YouTube の動画の投稿者名（投稿した時点。列を足す前の投稿には無い）
  viewCount?: number; // YouTube の再生回数（投稿した時点。列を足す前の投稿には無い）
  startSeconds?: number; // 再生を始める秒（秒数つきの URL で投稿した曲だけ。無ければ頭から）
  durationSeconds?: number; // 動画の長さ（秒。投稿した時点。列を足す前の投稿と、長さが決まっていない動画には無い）
  postedById: string; // 投稿者の users.id。同じ名前の人がいるので、人の見分けは必ずこれでする
  isFavorite: boolean; // 見ている本人がお気に入りにしているか（未ログインなら false）
  postedBy: string; // 投稿者名（Google ログイン時の名前、またはマイページで変えた名前）
  postedByIconUrl?: string; // 投稿者のアイコン画像（Google ログイン時の画像、またはマイページで変えた画像）。無ければ頭文字を出す
  category: CategoryId;
  oshiPoints: OshiPointId[];
  favoriteCount: number;
  comment?: string; // 投稿者のひとこと（詳細画面に出す。無い曲は出さない）
  isSensitive: boolean; // 投稿者が付けたセンシティブの印（下ネタなど）
  postedAt: string; // ISO 8601
};

// 曲の長さの合計（秒）。長さが分からない曲は足さない
export const totalSeconds = (list: Song[]): number => list.reduce((sum, song) => sum + (song.durationSeconds ?? 0), 0);

// 曲カードの見せ方。ranking=順位・投稿者・票数つき、user=投稿者ごとの一覧（順位・投稿者・票数を出さない）、favorites=お気に入り一覧（投稿者名は出す。順位・票数は出さない）
export type RowVariant = "ranking" | "user" | "mine" | "favorites";
