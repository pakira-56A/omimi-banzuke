import { APP_NAME, CATEGORIES, SHARE_HASHTAGS, SHARE_SUFFIX, SITE_URL, USER_PAGE } from "@/lib/constants";
import type { Song } from "@/lib/songs";
import { userPath } from "@/lib/user-path";

// X の「#アプリ名」の検索結果（最新順）の URL。一覧の下の「遊んだみんなの感想をXで見る」ボタンが開く
export function buildXReviewsUrl(): string {
  return `https://x.com/hashtag/${encodeURIComponent(APP_NAME)}?src=hashtag_click&f=live`;
}

// X のシェア画面（投稿画面）の URL。文面は「1行目は空行／#アプリ名 #RUNTEQ祭／動画名＋「を布教します」＋部門の絵文字／投稿詳細画面URL」
export function buildXShareUrl({ id, title, category }: Pick<Song, "id" | "title" | "category">): string {
  const emoji = CATEGORIES.find((c) => c.id === category)?.shareEmoji ?? "";
  return buildShareIntent(title, emoji, `${SITE_URL}/songs/${id}`);
}

// ユーザーの投稿一覧のシェア（マイページと投稿者ページ）。URL は /users/<ユーザーID>（名前を変えても切れない）
export function buildUserShareUrl(name: string, userId: string): string {
  return buildShareIntent(`${name}${USER_PAGE.shareText}`, USER_PAGE.shareEmoji, `${SITE_URL}${userPath(userId)}`);
}

function buildShareIntent(title: string, emoji: string, url: string): string {
  const params = new URLSearchParams({ text: `\n${SHARE_HASHTAGS}\n${title}${SHARE_SUFFIX}${emoji}\n${url}` });
  return `https://x.com/intent/post?${params}`;
}
