"use client";

import { useRouter } from "next/navigation";
import { SessionProvider, signIn, signOut, useSession } from "next-auth/react";
import type { MouseEvent, ReactNode } from "react";
import { toast } from "sonner";
import { LOGIN_REQUIRED_MESSAGE } from "@/lib/constants";
import { getUserIdByName } from "@/lib/mock-users";

// 画面側のログイン状態はここ1か所（中身は Auth.js）。ここは表示の出し分けだけ。
// 書き込みを受けるサーバー側の本人確認は src/lib/auth/guards.ts で別に行う
export function LoginStateProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

export function useLoginState() {
  const { data, status } = useSession();
  return {
    // 確かめ終わるまでは loading（ヘッダーは、どちらの表示も出さずに待つ）
    loading: status === "loading",
    loggedIn: status === "authenticated",
    userId: data?.user?.id,
    login: () => signIn("google"),
    logout: () => signOut({ redirectTo: "/" }),
  };
}

// ログインの確かめはここ1か所。ログインが要るリンク・ボタンの onClick に渡す。
// あるある神経衰弱と同じ：未ログインなら止めて「Googleログインが必要だよ〜！」を出し、ホームへ戻す
export function useRequireLogin() {
  const { loggedIn } = useLoginState();
  const router = useRouter();
  return (event: MouseEvent) => {
    if (loggedIn) return;
    event.preventDefault();
    toast.error(LOGIN_REQUIRED_MESSAGE);
    router.push("/");
  };
}

// 投稿者がログイン中の本人かどうか（未ログインなら誰の投稿でも false）。
// 一覧がまだモックのデータなので、投稿者名 → ユーザーID の対応表を通して ID で比べる（名前では比べない）
export function useIsOwner(postedBy: string) {
  const { userId } = useLoginState();
  return userId !== undefined && getUserIdByName(postedBy) === userId;
}

// ログイン中の本人の投稿にだけ出す（編集・削除）
export function OwnerGate({ postedBy, children }: { postedBy: string; children: ReactNode }) {
  return useIsOwner(postedBy) ? children : null;
}
