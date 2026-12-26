// 投稿者の投稿一覧ページのパス。URL は名前でなくユーザーID（名前を変えてもシェアしたリンクが切れない）
export function userPath(id: string): string {
  return `/users/${encodeURIComponent(id)}`;
}

// マイページのパス。部門を渡すと、その部門のタブを開いた状態になる（投稿した直後に使う）
export function myPagePath(category?: string | null): string {
  return category ? `/mypage?tab=${encodeURIComponent(category)}` : "/mypage";
}
