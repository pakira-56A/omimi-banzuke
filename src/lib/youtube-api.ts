import { z } from "zod";

import { LIMITS, type VideoRefusal } from "@/lib/constants";

// YouTube Data API v3。サーバー側だけで使う（鍵は環境変数 YOUTUBE_API_KEY。NEXT_PUBLIC_ を付けない）。
// 鍵は URL でなくヘッダーで送り、エラーにも相手の返事や URL を入れない（ログや画面に鍵が出ないように）

const API_URL = "https://www.googleapis.com/youtube/v3";
const MUSIC_CATEGORY_ID = "10";
const TIMEOUT_MS = 8_000;
// 1日の枠を使い切ったときに YouTube が返す理由
const QUOTA_REASONS = ["quotaExceeded", "dailyLimitExceeded"];

export type Video = { id: string; title: string; channel: string; viewCount: number };
// hiddenCount は、再生回数が上限を超えていて候補から外した数
export type VideoSearchResult = { videos: Video[]; hiddenCount: number };

export class YouTubeError extends Error {
  // quota: 今日の枠を使い切った／failed: それ以外（通信の失敗、鍵の間違いなど）
  constructor(readonly kind: "quota" | "failed", detail: string) {
    super(`YouTube API: ${detail}`);
    this.name = "YouTubeError";
  }
}

const errorSchema = z.object({ error: z.object({ errors: z.array(z.object({ reason: z.string() })) }) });
const searchSchema = z.object({ items: z.array(z.object({ id: z.object({ videoId: z.string() }) })) });
const videosSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      snippet: z.object({ title: z.string(), channelTitle: z.string(), categoryId: z.string() }),
      status: z.object({ privacyStatus: z.string(), embeddable: z.boolean() }),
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

async function callApi<T>(path: "search" | "videos", params: Record<string, string>, schema: z.ZodType<T>): Promise<T> {
  const headers = { "X-goog-api-key": apiKey() };
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(`${API_URL}/${path}?${new URLSearchParams(params)}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    body = await response.json();
  } catch {
    throw new YouTubeError("failed", `${path} の通信に失敗`);
  }
  if (!response.ok) {
    const reason = errorSchema.safeParse(body).data?.error.errors[0]?.reason ?? "unknown";
    throw new YouTubeError(QUOTA_REASONS.includes(reason) ? "quota" : "failed", `${path} が ${response.status}（${reason}）`);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new YouTubeError("failed", `${path} の返事の形が違う`);
  return parsed.data;
}

async function fetchItems(ids: string[]): Promise<VideoItem[]> {
  if (ids.length === 0) return [];
  const { items } = await callApi("videos", { part: "snippet,statistics,status", id: ids.join(",") }, videosSchema);
  return items;
}

// 投稿のきまり（design.md「投稿のきまり」）に合うかを確かめる。合えば画面と保存に使う形、合わなければ理由を返す
function judge(item: VideoItem | undefined): Video | VideoRefusal {
  const viewCount = item?.statistics?.viewCount;
  if (!item || item.status.privacyStatus !== "public" || !item.status.embeddable || viewCount === undefined) return "unavailable";
  if (viewCount > LIMITS.maxViewCount) return "over";
  if (item.snippet.categoryId !== MUSIC_CATEGORY_ID) return "notMusic";
  return { id: item.id, title: item.snippet.title, channel: item.snippet.channelTitle, viewCount };
}

// 1本の動画。検索の回数は減らない
export async function fetchVideo(id: string): Promise<Video | VideoRefusal> {
  const items = await fetchItems([id]);
  return judge(items.find((item) => item.id === id));
}

// 言葉で探す（音楽の分類だけ）。検索の返事には再生回数が無いので、動画の情報を取り直して確かめる
export async function searchYouTube(keyword: string): Promise<VideoSearchResult> {
  const found = await callApi(
    "search",
    {
      part: "snippet",
      type: "video",
      videoCategoryId: MUSIC_CATEGORY_ID,
      videoEmbeddable: "true",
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
