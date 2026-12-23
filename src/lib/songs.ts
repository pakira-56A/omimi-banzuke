import type { CategoryId, OshiPointId } from "@/lib/constants";

export type Song = {
  id: string;
  videoId: string; // YouTube の動画 ID（サムネイル・再生に使う）
  title: string; // YouTube の動画タイトルそのまま
  postedBy: string; // 投稿者名（Google ログイン時の名前、またはマイページで変えた名前）
  postedByIconUrl?: string; // 投稿者のアイコン画像（Google ログイン時の画像、またはマイページで変えた画像）。無ければ頭文字を出す
  category: CategoryId;
  oshiPoints: OshiPointId[];
  votes: number;
  postedAt: string; // ISO 8601
};
