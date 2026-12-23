const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
]);

// 動画を指す YouTube の URL かを調べる（watch?v=・youtu.be/・shorts/・live/）
export function isYoutubeVideoUrl(input: string): boolean {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (url.hostname === "youtu.be") return url.pathname.length > 1;
  if (!YOUTUBE_HOSTS.has(url.hostname)) return false;
  if (url.pathname === "/watch") return Boolean(url.searchParams.get("v"));
  return /^\/(shorts|live)\/[^/]+/.test(url.pathname);
}

// 動画の ID を取り出す（isYoutubeVideoUrl が true の URL だけ渡す）
export function extractVideoId(input: string): string {
  const url = new URL(input.trim());
  if (url.hostname === "youtu.be") return url.pathname.slice(1);
  if (url.pathname === "/watch") return url.searchParams.get("v") ?? "";
  return url.pathname.split("/")[2] ?? "";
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

// 再生地点の指定（t・start・time_continue）を取り除いた URL にする（動画 URL でなければそのまま返す）
export function stripStartTime(input: string): string {
  if (!isYoutubeVideoUrl(input)) return input;
  const url = new URL(input.trim());
  for (const key of ["t", "start", "time_continue"])
    url.searchParams.delete(key);
  url.hash = url.hash.replace(/^#t=.*/, "");
  return url.toString();
}
