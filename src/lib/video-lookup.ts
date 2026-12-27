import { takeVideoLookup } from "@/db/searches";
import type { AppDb } from "@/lib/auth/users";
import { LIMITS, POST_ERRORS, VIDEO_REFUSALS } from "@/lib/constants";
import { assertYouTubeReady, fetchVideo, type VideoDetail } from "@/lib/youtube-api";

// 確認は、投稿のための分を残して止める。確認が通った動画が、投稿するときに回数で断られないようにするため
const MAX_LOOKUPS = {
  check: LIMITS.videoLookupsPerUserPerDay - LIMITS.videoLookupsKeptForPosting,
  post: LIMITS.videoLookupsPerUserPerDay,
} as const;

type Lookup = { status: "ok"; video: VideoDetail } | { status: "error"; message: string };

// 動画の情報を YouTube に聞く。直接呼ばれても1人でアプリ全体の枠を使い切れないように、聞く前に1人1日の回数を数える
export async function lookUpVideo(db: AppDb, userId: string, videoId: string, purpose: keyof typeof MAX_LOOKUPS): Promise<Lookup> {
  assertYouTubeReady();
  if (!(await takeVideoLookup(db, userId, MAX_LOOKUPS[purpose], new Date()))) {
    return { status: "error", message: POST_ERRORS.videoLookupsUsedUp };
  }
  const video = await fetchVideo(videoId);
  return typeof video === "string" ? { status: "error", message: VIDEO_REFUSALS[video] } : { status: "ok", video };
}
