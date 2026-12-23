import { getUserIdByName } from "@/lib/mock-users";

// 投稿者の投稿一覧ページのパス。URL は名前でなくユーザーID（名前を変えてもシェアしたリンクが切れない）
export function userPath(name: string): string {
  return userPathById(getUserIdByName(name) ?? "");
}

export function userPathById(id: string): string {
  return `/users/${encodeURIComponent(id)}`;
}
