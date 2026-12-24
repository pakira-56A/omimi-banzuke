"use client";

import type { ReactNode } from "react";
import { useIsOwner, useLoginState } from "@/components/layout/login-state";

// お気に入りボタンは、ログイン中で、かつ自分の投稿ではないカードにだけ出す（一覧・詳細で共通）
export function FavoriteGate({
  postedById,
  children,
}: {
  postedById: string;
  children: ReactNode;
}) {
  const { loggedIn } = useLoginState();
  const isOwner = useIsOwner(postedById);
  if (!loggedIn || isOwner) return null;
  return children;
}
