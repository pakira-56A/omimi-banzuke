import { POST_ERRORS } from "@/lib/constants";
import type { Video } from "@/lib/youtube-api";

// サーバーの処理（src/app/post/actions.ts）が画面に返す形

type Failure = { status: "error"; message: string };

// postedSongId は、投稿済みの動画のときだけ入る（選べない）
export type Candidate = Video & { postedSongId?: string };
export type PostedSong = { id: string; title: string };

// 今日の残りの検索回数と、それがいつの分か（日本時間の日付）
export type SearchesLeft = { left: number; day: string };

export type SearchResult =
  | { status: "found"; candidates: Candidate[]; hiddenCount: number; remaining: number }
  | { status: "posted"; songs: PostedSong[] }
  | { status: "usedUp" }
  // remaining は、YouTube に聞いたあとで失敗したときの残りの回数
  | (Failure & { remaining?: number });

// title は、貼った URL の動画の曲名（入力欄の下に出して、動画が合っているか見てもらう）
export type VideoCheckResult = { status: "ok"; title: string } | { status: "duplicate"; songId: string } | Failure;
export type CreateResult = { status: "done" } | { status: "duplicate"; songId: string } | Failure;
export type SaveResult = { status: "done" } | Failure;

// 通信が切れてサーバーまで届かなかったときも、失敗として受け取る（成功の表示に進ませない）
export function orFailure<T>(call: Promise<T>): Promise<T | Failure> {
  return call.catch(() => ({ status: "error", message: POST_ERRORS.failed }));
}
