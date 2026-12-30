import Link from "next/link";
import type { ReactNode } from "react";
import { UI_STYLES } from "@/lib/ui-styles";

// 投稿画面へのオレンジのボタン（一覧が空のとき・ヘッダー検索で候補が無いとき）。フッターの「投稿」と同じく、未ログインでも進める
export function NewPostLink({ children }: { children: ReactNode }) {
  return (
    <Link href="/post/create" className={UI_STYLES.newPostButton}>
      {children}
    </Link>
  );
}
