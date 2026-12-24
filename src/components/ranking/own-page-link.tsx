"use client";

import Link from "next/link";
import { useMockAuth } from "@/components/layout/mock-auth";
import { MOCK_LOGIN_USER_ID, USER_PAGE } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 自分の投稿一覧（/users/<自分のID>）を自分で開いたときだけ、マイページへのリンクを出す
export function OwnPageLink({ userId }: { userId: string }) {
  const { loggedIn } = useMockAuth();
  if (!loggedIn || userId !== MOCK_LOGIN_USER_ID) return null;
  return (
    <p className="text-center">
      <Link href="/mypage" className={UI_STYLES.ownPageLink}>
        {USER_PAGE.mypageLink}
      </Link>
    </p>
  );
}
