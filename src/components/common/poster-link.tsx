"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useIsOwner } from "@/components/layout/login-state";
import { UI_STYLES } from "@/lib/ui-styles";
import { userPath } from "@/lib/user-path";

// 投稿者名のリンク。ログイン中の本人なら /mypage、他人なら /users/<ユーザーID>
export function PosterLink({ name, children }: { name: string; children: ReactNode }) {
  const isOwner = useIsOwner(name);
  return (
    <Link href={isOwner ? "/mypage" : userPath(name)} className={`${UI_STYLES.userLink} wrap-anywhere`}>
      {children}
    </Link>
  );
}
