"use client";

import { useRouter } from "next/navigation";
import { SessionProvider, signIn, signOut, useSession } from "next-auth/react";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { StatusMessage } from "@/components/common/status-message";
import { clearJustLoggedIn, markJustLoggedIn } from "@/lib/just-logged-in";
import {
  LOGIN_ERROR_MESSAGE,
  LOGIN_REQUIRED_MESSAGE,
  LOGOUT_ERROR_MESSAGE,
} from "@/lib/constants";

// 画面側のログイン状態はここ1か所（中身は Auth.js）。ここは表示の出し分けだけ。
// 書き込みを受けるサーバー側の本人確認は src/lib/auth/guards.ts で別に行う
export function LoginStateProvider({ children }: { children: ReactNode }) {
  useLoginErrorToast();
  return <SessionProvider>{children}</SessionProvider>;
}

// ログインに失敗すると Auth.js が /?error=... に戻す（src/auth.ts の pages）。そこでメッセージを出し、URL から error を消す
function useLoginErrorToast() {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("error")) return;
    toast.error(LOGIN_ERROR_MESSAGE);
    clearJustLoggedIn();
    url.searchParams.delete("error");
    window.history.replaceState(null, "", url);
  }, []);
}

export function useLoginState() {
  const { data, status } = useSession();
  return {
    // 確かめ終わるまでは loading（ヘッダーは、どちらの表示も出さずに待つ）
    loading: status === "loading",
    loggedIn: status === "authenticated",
    // ログイン中の本人の users.id。名前とアイコンは古いことがあるので、ここからは出さない（DB の値を使う）
    userId: data?.user?.id,
    // ログインしたらマイページへ移す（Google の名前のままになっていないか、自分の名前を見てもらうため）
    login: () => startLogin("/mypage"),
    // 投稿画面だけは、書きかけを戻せるように今の画面へ戻す
    loginAndStay: () => startLogin(undefined),
    logout: () => signOut({ redirectTo: "/" }).catch(() => toast.error(LOGOUT_ERROR_MESSAGE)),
  };
}

// redirectTo を渡さなければ、Auth.js が今の画面へ戻す。
// 通信が切れているなどで失敗したら、黙って止まらずメッセージを出す
function startLogin(redirectTo: string | undefined) {
  markJustLoggedIn();
  return signIn("google", redirectTo ? { redirectTo } : undefined).catch(() => {
    clearJustLoggedIn();
    toast.error(LOGIN_ERROR_MESSAGE);
  });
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

// ログインが要る画面を、未ログインで直接開いたときに中身の代わりに出す。フッターから押したときと同じく、メッセージを出してホームへ戻す
export function LoginRequired() {
  const router = useRouter();
  useEffect(() => {
    // id を付けて、同じメッセージが2つ重ならないようにする
    toast.error(LOGIN_REQUIRED_MESSAGE, { id: LOGIN_REQUIRED_MESSAGE });
    router.replace("/");
  }, [router]);
  return <StatusMessage>{LOGIN_REQUIRED_MESSAGE}</StatusMessage>;
}

// 投稿者がログイン中の本人かどうか（未ログインなら誰の投稿でも false）。同じ名前の人がいるので users.id で比べる
export function useIsOwner(postedById: string) {
  const { userId } = useLoginState();
  return userId !== undefined && postedById === userId;
}

// ログイン中の本人の投稿にだけ出す（編集・削除）
export function OwnerGate({ postedById, children }: { postedById: string; children: ReactNode }) {
  return useIsOwner(postedById) ? children : null;
}
