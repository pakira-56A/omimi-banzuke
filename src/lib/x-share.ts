import { SHARE_HASHTAGS, SHARE_SUFFIX, SITE_URL, USER_PAGE } from "@/lib/constants";
import { userPath } from "@/lib/user-path";

// X のシェア画面（投稿画面）の URL。文面は「1行目は空行／#アプリ名 #RUNTEQ祭／動画名＋「を布教します」／投稿詳細画面URL」
export function buildXShareUrl(title: string, songId: string): string {
  return buildShareIntent(title, `${SITE_URL}/songs/${songId}`);
}

// ユーザーの投稿一覧のシェア（マイページと投稿者ページ）。URL は /users/<ユーザーID>（名前を変えても切れない）
export function buildUserShareUrl(name: string, userId: string): string {
  return buildShareIntent(`${name}${USER_PAGE.shareText}`, `${SITE_URL}${userPath(userId)}`);
}

function buildShareIntent(title: string, url: string): string {
  const params = new URLSearchParams({ text: `\n${SHARE_HASHTAGS}\n${title}${SHARE_SUFFIX}\n${url}` });
  return `https://x.com/intent/post?${params}`;
}
