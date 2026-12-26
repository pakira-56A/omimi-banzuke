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

// 再生地点の指定（t・start・time_continue）を取り除いた URL にする（動画 URL でなければそのまま返す）
export function stripStartTime(input: string): string {
  if (!videoIdFromUrl(input)) return input;
  const url = new URL(withScheme(input));
  for (const key of ["t", "start", "time_continue"])
    url.searchParams.delete(key);
  url.hash = url.hash.replace(/^#t=.*/, "");
  return url.toString();
}
