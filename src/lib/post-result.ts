import { unstable_isUnrecognizedActionError } from "next/navigation";
import { POST_ERRORS } from "@/lib/constants";
import type { Video } from "@/lib/youtube-api";

// サーバーの処理（src/app/post/actions.ts）が画面に返す形

type Failure = { status: "error"; message: string };

// 探して見つかった動画（投稿済みの動画は入らない）
export type Candidate = Video;
export type PostedSong = { id: string; title: string; videoId: string; channel: string | null; isFavorite: boolean };

// 今日の残りの検索回数と、それがいつの分か（日本時間の日付）
export type SearchesLeft = { left: number; day: string };

// posted は、探した言葉に当てはまる投稿済みの曲。YouTube の回数が尽きた・失敗したときも入る（無ければ、項目ごと無い）
export type SearchResult = { posted?: PostedSong[] } & (
  | { status: "found"; candidates: Candidate[]; hiddenCount: number; remaining: number }
  | { status: "usedUp" }
  // remaining は、YouTube に聞いたあとで失敗したときの残りの回数
  | (Failure & { remaining?: number })
);

// title は、貼った URL の動画の曲名（入力欄の下に出して、動画が合っているか見てもらう）
export type VideoCheckResult = { status: "ok"; title: string; channel: string; viewCount: number } | { status: "duplicate"; songId: string } | Failure;
export type CreateResult = { status: "done" } | { status: "duplicate"; songId: string } | Failure;
export type SaveResult = { status: "done" } | Failure;

// 時間をおけば通るかもしれない失敗（通信・YouTube の一時的な失敗）。動画そのものが断られたとき・回数を使い切ったときは違う
const TEMPORARY_FAILURES: string[] = [POST_ERRORS.failed, POST_ERRORS.youtubeFailed];

// URL の確認を、同じ URL のままやり直せるか
export function canRetryCheck(result: VideoCheckResult | null): boolean {
  return result?.status === "error" && TEMPORARY_FAILURES.includes(result.message);
}

// 画面が古い版のままで、呼んだ処理がサーバーにもう無かったか
export function isOutdated(result: { status: string; message?: string } | null): boolean {
  return result?.status === "error" && result.message === POST_ERRORS.outdated;
}

// 通信が切れてサーバーまで届かなかったときも、失敗として受け取る（成功の表示に進ませない）。
// 画面が古い版のままのときは、再読み込みを案内する。failed は、それ以外の失敗の文言
export function orFailure<T>(call: Promise<T>, failed: string = POST_ERRORS.failed): Promise<T | Failure> {
  return call.catch((error: unknown) => ({
    status: "error",
    message: unstable_isUnrecognizedActionError(error) ? POST_ERRORS.outdated : failed,
  }));
}
