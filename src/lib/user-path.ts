// 投稿者の投稿一覧ページのパス。URL は名前でなくユーザーID（名前を変えてもシェアしたリンクが切れない）
export function userPath(id: string): string {
  return `/users/${encodeURIComponent(id)}`;
}
