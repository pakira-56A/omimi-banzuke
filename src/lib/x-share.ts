import { APP_NAME, SITE_URL } from "@/lib/constants";

// X のシェア画面（投稿画面）の URL。文面は「1行目は空行／#アプリ名／動画名／投稿詳細画面URL」
export function buildXShareUrl(title: string, songId: string): string {
  const params = new URLSearchParams({
    text: `\n#${APP_NAME}\n${title}\n${SITE_URL}/songs/${songId}`,
  });
  return `https://x.com/intent/post?${params}`;
}
