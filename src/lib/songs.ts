import type { CategoryId, OshiPointId } from "@/lib/constants";

export type Song = {
  id: string;
  title: string; // YouTube の動画タイトルそのまま
  postedBy: string;
  category: CategoryId;
  oshiPoints: OshiPointId[];
  votes: number;
  postedAt: string; // ISO 8601
};
