"use client";

import type { ReactNode } from "react";
import { useMockAuth } from "@/components/layout/mock-auth";
import { MOCK_LOGIN_USER } from "@/lib/constants";

// お気に入りボタンは、ログイン中で、かつ自分の投稿ではないカードにだけ出す
export function FavoriteGate({
  postedBy,
  children,
}: {
  postedBy: string;
  children: ReactNode;
}) {
  const { loggedIn } = useMockAuth();
  if (!loggedIn || postedBy === MOCK_LOGIN_USER) return null;
  return children;
}
