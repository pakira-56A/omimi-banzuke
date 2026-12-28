import { findPostedSongIds, selectSongsByTitle } from "@/db/posts";
import { returnSearch, saveCachedSearch, selectCachedSearch, selectSearchesLeft, takeSearch } from "@/db/searches";
import type { AppDb } from "@/lib/auth/users";
import { LIMITS, POST_ERRORS } from "@/lib/constants";
import { logError } from "@/lib/log-error";
import type { SearchResult } from "@/lib/post-result";
import { normalizeForSearch } from "@/lib/search-text";
import { assertYouTubeReady, searchYouTube, YouTubeError, type VideoSearchResult } from "@/lib/youtube-api";

// 動画を探す。投稿済みの曲と、YouTube の候補（使い回せる結果があればそれ）の両方を返す。回数が減るのは、YouTube に聞いたときだけ。
// YouTube の回数が尽きた・失敗したときも、投稿済みの曲は返す
export async function searchVideos(db: AppDb, userId: string, keyword: string): Promise<SearchResult> {
  const posted = await selectSongsByTitle(db, normalizeForSearch(keyword), LIMITS.postedMatchCount, userId);
  const result = await searchCandidates(db, userId, keyword);
  return posted.length > 0 ? { ...result, posted } : result;
}

async function searchCandidates(db: AppDb, userId: string, keyword: string): Promise<SearchResult> {
  const now = new Date();
  const key = normalizeForSearch(keyword);

  const cached = await selectCachedSearch(db, key, now);
  if (cached) return found(db, cached, await selectSearchesLeft(db, userId, now));

  assertYouTubeReady();
  const remaining = await takeSearch(db, userId, now);
  if (remaining === null) return { status: "usedUp" };

  try {
    const result = await searchYouTube(keyword);
    // ためられなくても、見つけた動画は返す。ログには、エラーの種類とメッセージだけが残る（logError）
    await saveCachedSearch(db, key, result, now).catch((error) => logError(error, "検索結果をためられなかった（結果は返した）"));
    return found(db, result, remaining);
  } catch (error) {
    if (!(error instanceof YouTubeError)) throw error;
    logError(error);
    // 検索は通って、そのあとの動画の情報（videos.list）だけ断られたときも、検索は済んでいるので回数は戻さない
    if (error.kind === "failed" || error.path !== "search") return { status: "error", message: POST_ERRORS.youtubeFailed, remaining };
    // アプリ全体の枠が尽きて検索できていないので、この人の1回分は戻す
    await returnSearch(db, userId, now);
    return { status: "error", message: POST_ERRORS.youtubeQuota, remaining: remaining + 1 };
  }
}

// 投稿済みの動画は候補から外して、外した数に足す（ためた結果には入れず、毎回確かめる）
async function found(db: AppDb, { videos, hiddenCount }: VideoSearchResult, remaining: number): Promise<SearchResult> {
  const posted = await findPostedSongIds(db, videos.map((video) => video.id));
  const candidates = videos.filter((video) => !posted.has(video.id));
  return { status: "found", candidates, hiddenCount: hiddenCount + videos.length - candidates.length, remaining };
}
