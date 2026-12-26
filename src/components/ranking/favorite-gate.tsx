"use client";

import type { ReactNode } from "react";
import { useIsOwner } from "@/components/layout/login-state";

// お気に入りボタンは、自分の投稿ではないカードにだけ出す（一覧・詳細で共通）。
// 未ログインの人にも出す（押したときのお知らせは FavoriteButton）
export function FavoriteGate({
  postedById,
  children,
}: {
  postedById: string;
  children: ReactNode;
}) {
  return useIsOwner(postedById) ? null : children;
}
