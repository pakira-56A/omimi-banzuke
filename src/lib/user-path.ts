// 投稿者の投稿一覧ページのパス。モックでは投稿者名で引く（本実装でユーザー ID に変える）
export function userPath(name: string): string {
  return `/users/${encodeURIComponent(name)}`;
}
