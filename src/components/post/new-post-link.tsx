"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useRequireLogin } from "@/components/layout/login-state";
import { UI_STYLES } from "@/lib/ui-styles";

// 投稿画面へのオレンジのボタン（一覧が空のとき・ヘッダー検索で候補が無いとき）。未ログインならフッターの「投稿」と同じく止める
export function NewPostLink({ children }: { children: ReactNode }) {
  const requireLogin = useRequireLogin();
  return (
    <Link href="/post/create" className={UI_STYLES.newPostButton} onClick={requireLogin}>
      {children}
    </Link>
  );
}
