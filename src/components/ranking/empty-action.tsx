"use client";

import { GoogleLoginButton } from "@/components/layout/google-login-button";
import { useLoginState } from "@/components/layout/login-state";
import { NewPostLink } from "@/components/post/new-post-link";
import { RANKING_TEXT } from "@/lib/constants";
import { UI_STYLES } from "@/lib/ui-styles";

// 一覧が空のときに、文の下の中央に出すボタン：ログイン済みなら投稿ボタン、未ログインなら Google ログインボタン
export function EmptyAction() {
  const { loading, loggedIn } = useLoginState();
  // 確かめ終わるまでは何も出さない（ログイン済みの人に、一瞬ログインボタンを見せない）
  if (loading) return null;
  if (loggedIn) return <NewPostLink>{RANKING_TEXT.postFirst}</NewPostLink>;
  return (
    <div className={UI_STYLES.emptyLogin}>
      <GoogleLoginButton />
    </div>
  );
}
