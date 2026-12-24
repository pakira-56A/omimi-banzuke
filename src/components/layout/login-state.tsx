"use client";

import { useRouter } from "next/navigation";
import { SessionProvider, signIn, signOut, useSession } from "next-auth/react";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import { toast } from "sonner";
import {
  LOGIN_ERROR_MESSAGE,
  LOGIN_REQUIRED_MESSAGE,
  LOGOUT_ERROR_MESSAGE,
  MOCK_LOGIN_USER_ID,
} from "@/lib/constants";
import { getUserIdByName } from "@/lib/mock-users";

// 画面側のログイン状態はここ1か所（中身は Auth.js）。ここは表示の出し分けだけ。
// 書き込みを受けるサーバー側の本人確認は src/lib/auth/guards.ts で別に行う
export function LoginStateProvider({ children }: { children: ReactNode }) {
  useLoginErrorToast();
  return <SessionProvider>{children}</SessionProvider>;
}

// ログインに失敗すると Auth.js が /?error=... に戻す（src/auth.ts の pages.error）。そこでメッセージを出し、URL から error を消す
function useLoginErrorToast() {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("error")) return;
    toast.error(LOGIN_ERROR_MESSAGE);
    url.searchParams.delete("error");
    window.history.replaceState(null, "", url);
  }, []);
}

export function useLoginState() {
  const { status } = useSession();
  return {
    // 確かめ終わるまでは loading（ヘッダーは、どちらの表示も出さずに待つ）
    loading: status === "loading",
    loggedIn: status === "authenticated",
    // 一覧がまだモックのデータなので、ログイン中の本人はモックの「こたつ番長」として扱う（マイページ・投稿後の行き先と同じ人）。
    // 一覧を DB から出すときに、本物の ID（useSession の user.id）に替える
    userId: status === "authenticated" ? MOCK_LOGIN_USER_ID : undefined,
    // 通信が切れているなどで失敗したら、黙って止まらずメッセージを出す
    login: () => signIn("google").catch(() => toast.error(LOGIN_ERROR_MESSAGE)),
    logout: () => signOut({ redirectTo: "/" }).catch(() => toast.error(LOGOUT_ERROR_MESSAGE)),
  };
}

// ログインの確かめはここ1か所。ログインが要るリンク・ボタンの onClick に渡す。
// あるある神経衰弱と同じ：未ログインなら止めて「Googleログインが必要だよ〜！」を出し、ホームへ戻す
export function useRequireLogin() {
  const { loggedIn, loading } = useLoginState();
  const router = useRouter();
  return (event: MouseEvent) => {
    // 確かめ中（ページを開いた直後）は止めない。ログイン済みの人を未ログイン扱いで追い返さないため
    if (loggedIn || loading) return;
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
