import { z } from "zod";

import { LIMITS, SEARCH_REGION, type VideoRefusal } from "@/lib/constants";

// YouTube Data API v3。サーバー側だけで使う（鍵は環境変数 YOUTUBE_API_KEY。NEXT_PUBLIC_ を付けない）。
// 鍵は URL でなくヘッダーで送り、エラーにも相手の返事や URL を入れない（ログや画面に鍵が出ないように）

const API_URL = "https://www.googleapis.com/youtube/v3";
const TIMEOUT_MS = 8_000;
// 枠を使い切った・短い間に呼びすぎたときに YouTube が返す理由（https://developers.google.com/youtube/v3/docs/core_errors ）。
// 理由の一覧が無い返事もあるので、HTTP の 429 と status の RESOURCE_EXHAUSTED でも見分ける
const QUOTA_REASONS = ["quotaExceeded", "dailyLimitExceeded", "rateLimitExceeded", "userRateLimitExceeded"];
const QUOTA_STATUS = "RESOURCE_EXHAUSTED";

type ApiPath = "search" | "videos";

export type Video = { id: string; title: string; channel: string; viewCount: number };
// 1本だけ聞いたときの形。durationSeconds は動画の長さ（秒）。配信中など、長さが決まっていない動画には無い
export type VideoDetail = Video & { durationSeconds?: number };
// hiddenCount は、再生回数が上限を超えていて候補から外した数
export type VideoSearchResult = { videos: Video[]; hiddenCount: number };

export class YouTubeError extends Error {
  // quota: 枠を使い切った・呼びすぎで断られた／failed: それ以外（通信の失敗、鍵の間違いなど）。
  // path は、どの呼び出しで起きたか（YouTube に聞く前の失敗には無い）
  constructor(readonly kind: "quota" | "failed", detail: string, readonly path?: ApiPath) {
    super(`YouTube API: ${detail}`);
    this.name = "YouTubeError";
  }
}

const errorSchema = z.object({
  error: z.object({ status: z.string().optional(), errors: z.array(z.object({ reason: z.string() })).optional() }),
});
const searchSchema = z.object({ items: z.array(z.object({ id: z.object({ videoId: z.string() }) })) });
const videosSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      snippet: z.object({ title: z.string(), channelTitle: z.string() }),
      status: z.object({ privacyStatus: z.string(), embeddable: z.boolean() }),
      // 長さは「PT3M20S」の形。長さが決まっていない動画には無いか「P0D」になる
      contentDetails: z.object({ duration: z.string().optional() }).optional(),
      // 再生回数を隠している動画には viewCount が無い
      statistics: z.object({ viewCount: z.coerce.number().optional() }).optional(),
    }),
  ),
});
type VideoItem = z.infer<typeof videosSchema>["items"][number];

function apiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new YouTubeError("failed", "YOUTUBE_API_KEY が設定されていません");
  return key;
}

// 鍵が無いときに、検索の回数を減らす前に止める
export function assertYouTubeReady(): void {
  apiKey();
}

// YouTube が断った返事を、理由つきのエラーにする
function refusal(path: ApiPath, httpStatus: number, body: unknown): YouTubeError {
  const error = errorSchema.safeParse(body).data?.error;
  const reason = error?.errors?.[0]?.reason ?? error?.status ?? "unknown";
  const isQuota = httpStatus === 429 || error?.status === QUOTA_STATUS || QUOTA_REASONS.includes(reason);
  return new YouTubeError(isQuota ? "quota" : "failed", `${path} が ${httpStatus}（${reason}）`, path);
}

async function callApi<T>(path: ApiPath, params: Record<string, string>, schema: z.ZodType<T>): Promise<T> {
  const headers = { "X-goog-api-key": apiKey() };
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(`${API_URL}/${path}?${new URLSearchParams(params)}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // 断られたときは、本文が JSON でなくても HTTP の番号で見分ける
    body = response.ok ? await response.json() : await response.json().catch(() => null);
  } catch {
    throw new YouTubeError("failed", `${path} の通信に失敗`, path);
  }
  if (!response.ok) throw refusal(path, response.status, body);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new YouTubeError("failed", `${path} の返事の形が違う`, path);
  return parsed.data;
}

async function fetchItems(ids: string[]): Promise<VideoItem[]> {
  if (ids.length === 0) return [];
  const { items } = await callApi("videos", { part: "snippet,statistics,status,contentDetails", id: ids.join(",") }, videosSchema);
  return items;
}

// 投稿のきまり（design.md「投稿のきまり」）に合うかを確かめる。合えば画面と保存に使う形、合わなければ理由を返す
function judge(item: VideoItem | undefined): Video | VideoRefusal {
  const viewCount = item?.statistics?.viewCount;
  if (!item || item.status.privacyStatus !== "public" || !item.status.embeddable || viewCount === undefined) return "unavailable";
  if (viewCount > LIMITS.maxViewCount) return "over";
  return { id: item.id, title: item.snippet.title, channel: item.snippet.channelTitle, viewCount };
}

// YouTube の長さの書き方（PT1H2M3S・P1DT2H など）を秒にする。読めない・0 は undefined
function parseDuration(value = ""): number | undefined {
  const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(value);
  if (!match) return undefined;
  const [days, hours, minutes, seconds] = match.slice(1).map((part) => Number(part ?? 0));
  return ((days * 24 + hours) * 60 + minutes) * 60 + seconds || undefined;
}

// 1本の動画。検索の回数は減らない
export async function fetchVideo(id: string): Promise<VideoDetail | VideoRefusal> {
  const item = (await fetchItems([id])).find((found) => found.id === id);
  const video = judge(item);
  return typeof video === "string" ? video : { ...video, durationSeconds: parseDuration(item?.contentDetails?.duration) };
}

// 言葉で探す（URL で投稿するときと同じく、分類を問わない。「音楽」だけに絞ると、投稿できる動画が見つかりにくかった）。検索の返事には再生回数が無いので、動画の情報を取り直して確かめる
export async function searchYouTube(keyword: string): Promise<VideoSearchResult> {
  const found = await callApi(
    "search",
    {
      part: "snippet",
      type: "video",
      videoEmbeddable: "true",
      // 日本で見られている動画・日本語の動画を先に出す（絞り込みではなく、並びの寄せ方）
      regionCode: SEARCH_REGION.regionCode,
      relevanceLanguage: SEARCH_REGION.relevanceLanguage,
      maxResults: String(LIMITS.searchResultCount),
      q: keyword,
    },
    searchSchema,
  );
  const judged = (await fetchItems(found.items.map((item) => item.id.videoId))).map(judge);
  return {
    videos: judged.filter((result) => typeof result !== "string"),
    hiddenCount: judged.filter((result) => result === "over").length,
  };
}
