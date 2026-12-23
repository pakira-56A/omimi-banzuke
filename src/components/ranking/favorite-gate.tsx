"use client";

import type { ReactNode } from "react";
import { useIsOwner, useMockAuth } from "@/components/layout/mock-auth";

// お気に入りボタンは、ログイン中で、かつ自分の投稿ではないカードにだけ出す（一覧・詳細で共通）
export function FavoriteGate({
  postedBy,
  children,
}: {
  postedBy: string;
  children: ReactNode;
}) {
  const { loggedIn } = useMockAuth();
  const isOwner = useIsOwner(postedBy);
  if (!loggedIn || isOwner) return null;
  return children;
}
