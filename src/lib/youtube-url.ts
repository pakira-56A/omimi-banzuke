import { LIMITS } from "@/lib/constants";

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
]);

// 動画 ID は、英数字と - _ の11文字
export const YOUTUBE_VIDEO_ID = /^[\w-]{11}$/;

function videoIdPart(url: URL): string | null | undefined {
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.hostname === "youtu.be") return url.pathname.split("/")[1];
  if (!YOUTUBE_HOSTS.has(url.hostname)) return null;
  if (url.pathname === "/watch") return url.searchParams.get("v");
  return /^\/(?:shorts|live)\/([^/]+)/.exec(url.pathname)?.[1];
}

// 頭の「https://」「http://」が無い入力（youtu.be/… や www.youtube.com/… だけ）には「https://」を補う
function withScheme(input: string): string {
  const trimmed = input.trim();
  return /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

// YouTube の動画の URL（watch?v=・youtu.be/・shorts/・live/）から動画の ID を取り出す。頭の「https://」は無くてもよい。動画の URL でなければ null
export function videoIdFromUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(withScheme(input));
  } catch {
    return null;
  }
  const id = videoIdPart(url);
  return id && YOUTUBE_VIDEO_ID.test(id) ? id : null;
}

// YouTube の検索結果の URL（キーワードが空ならトップページ）
export function youtubeSearchUrl(query: string): string {
  return query
    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
    : "https://www.youtube.com/";
}

// サムネイル画像の URL（動画 ID から作る）
export function thumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
}

// 「90」「90s」「1m30s」「1h2m3s」を秒にする。読めない・0・上限超えは undefined
function parseStartTime(value: string | null): number | undefined {
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(value ?? "");
  if (!match) return undefined;
  const [hours, minutes, seconds] = match.slice(1).map((part) => Number(part ?? 0));
  const total = hours * 3600 + minutes * 60 + seconds;
  return total > 0 && total <= LIMITS.maxStartSeconds ? total : undefined;
}

// 動画の URL から、再生を始める秒（t・start・time_continue・#t=）を読む。複数あれば、この順で最初に読めた物。指定が無ければ undefined
export function startSecondsFromUrl(input: string): number | undefined {
  if (!videoIdFromUrl(input)) return undefined;
  const { searchParams, hash } = new URL(withScheme(input));
  const values = [...["t", "start", "time_continue"].map((key) => searchParams.get(key)), new URLSearchParams(hash.slice(1)).get("t")];
  return values.map(parseStartTime).find((seconds) => seconds !== undefined);
}
