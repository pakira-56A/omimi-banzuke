const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"]);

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
