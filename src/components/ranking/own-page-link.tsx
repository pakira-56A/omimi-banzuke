"use client";

import Link from "next/link";
import { useLoginState } from "@/components/layout/login-state";
import { USER_PAGE } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 自分の投稿一覧（/users/<自分のID>）を自分で開いたときだけ、マイページへのリンクを出す
export function OwnPageLink({ userId }: { userId: string }) {
  const { userId: myId } = useLoginState();
  if (userId !== myId) return null;
  return (
    <p className="text-center">
      <Link href="/mypage" className={UI_STYLES.ownPageLink}>
        {USER_PAGE.mypageLink}
      </Link>
    </p>
  );
}
