"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useIsOwner } from "@/components/layout/login-state";
import { UI_STYLES } from "@/lib/ui-styles";
import { userPath } from "@/lib/user-path";

// 投稿者名のリンク。ログイン中の本人なら /mypage、他人なら /users/<ユーザーID>
// tip を渡すと、乗せたときにその文の吹き出しが出る
export function PosterLink({ userId, tip, children }: { userId: string; tip?: string; children: ReactNode }) {
  const isOwner = useIsOwner(userId);
  return (
    <Link href={isOwner ? "/mypage" : userPath(userId)} data-tip={tip} className={`${UI_STYLES.userLink} wrap-anywhere`}>
      {children}
    </Link>
  );
}
