import type { CategoryId, OshiPointId } from "@/lib/constants";

export type Song = {
  id: string;
  videoId: string; // YouTube の動画 ID（サムネイル・再生に使う）
  title: string; // YouTube の動画タイトルそのまま
  postedBy: string; // 投稿者名（Google ログイン時の名前、またはマイページで変えた名前）
  postedByIconUrl?: string; // 投稿者のアイコン画像（Google ログイン時の画像、またはマイページで変えた画像）。無ければ頭文字を出す
  category: CategoryId;
  oshiPoints: OshiPointId[];
  favoriteCount: number;
  comment?: string; // 投稿者のひとこと（詳細画面に出す。無い曲は出さない）
  postedAt: string; // ISO 8601
};

// 曲カードの見せ方。ranking=順位・投稿者・票数つき、user=投稿者ごとの一覧（順位・投稿者・票数を出さない）、favorites=お気に入り一覧（投稿者名は出す。順位・票数は出さない）
export type RowVariant = "ranking" | "user" | "mine" | "favorites";
